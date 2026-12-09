import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';

const app = express();
const port = Number(process.env.PORT ?? 3000);
const isProduction = process.env.NODE_ENV === 'production';
const currentDir = path.dirname(fileURLToPath(import.meta.url));
const projectDir = path.resolve(currentDir, '..');

app.disable('x-powered-by');
app.use(express.json({ limit: '256kb' }));

app.get('/api/health', (_request, response) => {
  response.json({ ok: true, service: 'nasaq' });
});

app.post('/api/schedule-suggestions', async (request, response) => {
  const tasks = request.body?.tasks;
  if (!Array.isArray(tasks) || tasks.length < 1 || tasks.length > 100) {
    response.status(400).json({ error: 'أرسل من 1 إلى 100 مهمة للحصول على اقتراح.' });
    return;
  }

  const cleanTasks = tasks.map((task: unknown) => {
    if (!task || typeof task !== 'object') return null;
    const item = task as Record<string, unknown>;
    if (typeof item.id !== 'string' || typeof item.title !== 'string') return null;
    return {
      id: item.id.slice(0, 80),
      title: item.title.slice(0, 240),
      dueDate: typeof item.dueDate === 'string' ? item.dueDate.slice(0, 20) : '',
      time: typeof item.time === 'string' ? item.time.slice(0, 10) : '',
      priority: ['high', 'medium', 'low'].includes(String(item.priority)) ? item.priority : 'medium',
    };
  });

  if (cleanTasks.some((task) => task === null)) {
    response.status(400).json({ error: 'صيغة المهام غير صالحة.' });
    return;
  }

  const apiUrl = process.env.MANUS_API_URL;
  const apiKey = process.env.MANUS_API_KEY;
  if (!apiUrl || !apiKey) {
    response.status(503).json({ error: 'اقتراحات الذكاء الاصطناعي غير متاحة الآن. يمكنك متابعة ترتيب مهامك يدويًا.' });
    return;
  }

  try {
    const upstream = await fetch(`${apiUrl.replace(/\/$/, '')}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(30_000),
      body: JSON.stringify({
        model: 'gpt-5-mini',
        messages: [
          {
            role: 'system',
            content: 'أنت مساعد تخطيط يومي. رتّب المهام المرسلة ترتيبًا عمليًا مع إعطاء وزن أكبر للأولوية العالية والمواعيد الأقرب، ولا تحذف أي مهمة أو تغيّر بياناتها. أعد JSON فقط بالشكل: {"orderedIds":["..."],"reason":"جملة عربية قصيرة تشرح منطق الترتيب"}.',
          },
          {
            role: 'user',
            content: `رتّب هذه المهام حسب الأولوية والموعد، من الأسبق إلى الأبعد: ${JSON.stringify(cleanTasks)}`,
          },
        ],
        reasoning: { effort: 'minimal' },
        max_completion_tokens: 800,
      }),
    });

    const rawPayload = await upstream.text();
    let payload: {
      error?: { message?: string };
      choices?: Array<{ message?: { content?: string } }>;
    };
    try {
      payload = JSON.parse(rawPayload) as typeof payload;
    } catch {
      console.error('Schedule suggestion service returned a non-JSON response:', upstream.status);
      response.status(502).json({ error: 'أعادت خدمة الاقتراحات استجابة غير مفهومة. حاول مرة أخرى لاحقًا.' });
      return;
    }
    if (!upstream.ok || payload.error) {
      console.error('Schedule suggestion service failed:', payload.error?.message ?? upstream.status);
      response.status(upstream.status === 429 ? 429 : 502).json({ error: 'تعذّر إنشاء الاقتراح الآن. جرّب مرة أخرى بعد قليل.' });
      return;
    }

    const content = payload.choices?.[0]?.message?.content?.trim();
    if (!content) {
      response.status(502).json({ error: 'لم يصل اقتراح قابل للاستخدام. يمكنك ترتيب المهام يدويًا.' });
      return;
    }

    const jsonText = content.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
    let parsed: { orderedIds?: unknown; reason?: unknown };
    try {
      parsed = JSON.parse(jsonText) as typeof parsed;
    } catch {
      const firstBrace = jsonText.indexOf('{');
      const lastBrace = jsonText.lastIndexOf('}');
      if (firstBrace < 0 || lastBrace <= firstBrace) {
        console.error('Schedule suggestion model returned no parseable JSON object');
        response.status(502).json({ error: 'لم يصل اقتراح قابل للاستخدام. حاول مرة أخرى.' });
        return;
      }
      parsed = JSON.parse(jsonText.slice(firstBrace, lastBrace + 1)) as typeof parsed;
    }
    const allowedIds = new Set(cleanTasks.map((task) => task!.id));
    const orderedIds = Array.isArray(parsed.orderedIds)
      ? [...new Set(parsed.orderedIds.filter((id): id is string => typeof id === 'string' && allowedIds.has(id)))]
      : [];
    for (const task of cleanTasks) {
      if (!orderedIds.includes(task!.id)) orderedIds.push(task!.id);
    }

    response.json({
      orderedIds,
      reason: typeof parsed.reason === 'string' ? parsed.reason.slice(0, 240) : 'ابدأ بالأهم والأقرب موعدًا، ثم أكمل ما تبقى بهدوء.',
    });
  } catch (error) {
    console.error('Schedule suggestion request failed:', error instanceof Error ? error.message : 'unknown error');
    response.status(502).json({ error: 'تعذّر الاتصال بخدمة الاقتراحات. حاول لاحقًا.' });
  }
});

if (isProduction) {
  const distDir = path.join(projectDir, 'dist');
  app.use(express.static(distDir));
  app.get(/.*/, (_request, response) => response.sendFile(path.join(distDir, 'index.html')));
} else {
  const vite = await createViteServer({
    configFile: path.join(projectDir, 'vite.config.ts'),
    root: projectDir,
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);
}

app.listen(port, '0.0.0.0', () => {
  console.log(`Nasaq listening on 0.0.0.0:${port}`);
});
