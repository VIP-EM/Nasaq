import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import authRoutes from './auth.js';
import workspaceRoutes from './workspace.js';
import { createScheduleSuggestionHandler } from './suggestions.js';
import { initializeDatabase } from './core.js';

const app = express();
const port = Number(process.env.PORT ?? 3000);
const isProduction = process.env.NODE_ENV === 'production';
const currentDir = path.dirname(fileURLToPath(import.meta.url));
const projectDir = path.resolve(currentDir, '..');

app.disable('x-powered-by');
app.use(express.json({ limit: '256kb' }));
app.use('/api/auth', authRoutes);
app.use('/api/workspace', workspaceRoutes);

app.get('/api/health', (_request, response) => {
  response.json({ ok: true, service: 'nasaq' });
});
app.post('/api/schedule-suggestions', createScheduleSuggestionHandler());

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

await initializeDatabase();
app.listen(port, '0.0.0.0', () => {
  console.log(`Nasaq listening on 0.0.0.0:${port}`);
});
