import { Router, type Request, type Response } from 'express';
import { randomBytes } from 'node:crypto';
import { auth, checkOrigin, currentUser, db, ensureUserAndWorkspace, secureCookie, signJwt, tokenFromRequest, verifyJwt, type AuthUser } from './core.js';
import type { RowDataPacket } from 'mysql2/promise';

const router=Router();
const SESSION='webdev_app_session';
function callbackUrl(req: Request) { const base=process.env.APP_BASE_URL ? new URL(process.env.APP_BASE_URL).origin : `${req.get('x-forwarded-proto')?.split(',')[0] || req.protocol}://${req.get('x-forwarded-host')?.split(',')[0] || req.get('host')}`; return `${base}/api/auth/callback`; }
router.get('/login',(req,res)=>{
  const portal=process.env.MANUS_OAUTH_PORTAL_URL, project=process.env.MANUS_PROJECT_ID;
  if(!portal||!project||!process.env.MANUS_OAUTH_API_URL||!process.env.MANUS_JWT_SECRET){res.status(503).json({error:'إعدادات Manus OAuth غير متاحة.'});return;}
  let redirectUri: string; try { redirectUri=callbackUrl(req); } catch { res.status(400).json({error:'تعذر تحديد عنوان callback.'});return; }
  const requested=typeof req.query.returnTo==='string'?req.query.returnTo:'/';
  const returnTo=requested.startsWith('/')&&!requested.startsWith('//')&&!requested.includes('\\')?requested:'/';
  const nonce=randomBytes(32).toString('base64url'); const state=Buffer.from(JSON.stringify({redirectUri,nonce,returnTo})).toString('base64url');
  secureCookie(res,'webdev_oauth_nonce',nonce,10*60*1000);
  const target=new URL('/app-auth',portal); target.searchParams.set('appId',project); target.searchParams.set('redirectUri',redirectUri); target.searchParams.set('state',state); target.searchParams.set('responseType','code'); res.redirect(302,target.toString());
});
router.get('/callback',async(req,res)=>{
  const state=typeof req.query.state==='string'?req.query.state:''; const code=typeof req.query.code==='string'?req.query.code:''; const nonceCookie=req.headers.cookie?.split(';').map(s=>s.trim()).find(s=>s.startsWith('webdev_oauth_nonce='))?.slice('webdev_oauth_nonce='.length);
  res.clearCookie('webdev_oauth_nonce',{httpOnly:true,secure:true,sameSite:'none',path:'/'});
  try {
    const data=JSON.parse(Buffer.from(state,'base64url').toString()) as {redirectUri?:string;nonce?:string;returnTo?:string}; const expected=callbackUrl(req);
    if(!code||!nonceCookie||data.nonce!==decodeURIComponent(nonceCookie)||data.redirectUri!==expected) {res.status(400).send('OAuth state validation failed');return;}
    const api=process.env.MANUS_OAUTH_API_URL, project=process.env.MANUS_PROJECT_ID; if(!api||!project){res.status(503).send('OAuth unavailable');return;}
    const exchange=await fetch(`${api.replace(/\/$/,'')}/webdev.v1.WebDevAuthPublicService/ExchangeToken`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({clientId:project,grantType:'authorization_code',code,redirectUri:expected}),signal:AbortSignal.timeout(15000)});
    if(!exchange.ok){res.status(502).send('OAuth token exchange failed');return;} const token=await exchange.json() as {accessToken?:string}; if(typeof token.accessToken!=='string'||!token.accessToken){res.status(502).send('OAuth token exchange failed');return;}
    const infoRes=await fetch(`${api.replace(/\/$/,'')}/webdev.v1.WebDevAuthPublicService/GetUserInfo`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({accessToken:token.accessToken}),signal:AbortSignal.timeout(15000)});
    if(!infoRes.ok){res.status(502).send('OAuth identity lookup failed');return;} const info=await infoRes.json() as {openId?:string;name?:string;email?:string};
    if(typeof info.openId!=='string'||!info.openId||info.openId.length>191){res.status(502).send('OAuth identity response invalid');return;}
    const user:AuthUser={openId:info.openId,name:typeof info.name==='string'?info.name:'',email:typeof info.email==='string'?info.email:''}; await ensureUserAndWorkspace(user);
    secureCookie(res,SESSION,signJwt({appId:project,openId:user.openId,name:user.name,email:user.email,iat:Math.floor(Date.now()/1000),exp:Math.floor(Date.now()/1000)+30*86400}),30*86400*1000);
    const returnTo=typeof data.returnTo==='string'&&data.returnTo.startsWith('/')&&!data.returnTo.startsWith('//')&&!data.returnTo.includes('\\')?data.returnTo:'/';
    res.redirect(303,returnTo);
  } catch { res.status(400).send('OAuth callback failed'); }
});
router.get('/me',authenticated,async(req,res)=>{res.json({user:currentUser(req)});});
router.post('/logout',checkOrigin,(req,res)=>{res.clearCookie(SESSION,{httpOnly:true,secure:true,sameSite:'none',path:'/'});res.status(204).end();});
export default router;

export async function authenticated(req: Request, res: Response, next: (err?: unknown)=>void) {
  const claims=verifyJwt(tokenFromRequest(req)); if(!claims){res.status(401).json({error:'يلزم تسجيل الدخول.'});return;}
  const user:AuthUser={openId:String(claims.openId),name:typeof claims.name==='string'?claims.name:'',email:typeof claims.email==='string'?claims.email:''};
  try {
    const [found]=await db().query<RowDataPacket[]>('SELECT open_id FROM app_users WHERE open_id=?',[user.openId]);
    if(!found.length){
      const endpoint=process.env.MANUS_OAUTH_API_URL, project=process.env.MANUS_PROJECT_ID; if(!endpoint||!project){res.status(503).json({error:'تعذر مزامنة هوية الجلسة.'});return;}
      const r=await fetch(`${endpoint.replace(/\/$/,'')}/webdev.v1.WebDevAuthPublicService/GetUserInfoWithJwt`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jwtToken:tokenFromRequest(req),projectId:project}),signal:AbortSignal.timeout(15000)});
      if(!r.ok){res.status(401).json({error:'تعذر التحقق من هوية الجلسة.'});return;} const details=await r.json() as {openId?:string;name?:string;email?:string};
      if(details.openId!==user.openId){res.status(401).json({error:'هوية الجلسة غير متطابقة.'});return;} user.name=details.name||user.name; user.email=details.email||user.email;
    }
    await ensureUserAndWorkspace(user); (req as Request & {user:AuthUser}).user=user; next();
  } catch(error){next(error);}
}
