import express from 'express';
import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createScheduleSuggestionHandler } from '../../server/suggestions';

const tasks = [
  { id: 't-high', title: 'مهمة عاجلة', dueDate: '2026-12-09', time: '09:00', priority: 'high' },
  { id: 't-low', title: 'مهمة مرنة', dueDate: '2026-12-09', time: '15:00', priority: 'low' },
];

function createTestApp(fetcher: typeof fetch = fetch) {
  const app = express();
  app.use(express.json());
  app.post('/api/schedule-suggestions', createScheduleSuggestionHandler(fetcher));
  return app;
}

function modelReply(content: string, status = 200) {
  return new Response(JSON.stringify({ choices: [{ message: { content } }] }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

const originalApiUrl = process.env.MANUS_API_URL;
const originalApiKey = process.env.MANUS_API_KEY;
afterEach(() => {
  if (originalApiUrl === undefined) delete process.env.MANUS_API_URL;
  else process.env.MANUS_API_URL = originalApiUrl;
  if (originalApiKey === undefined) delete process.env.MANUS_API_KEY;
  else process.env.MANUS_API_KEY = originalApiKey;
});

describe('POST /api/schedule-suggestions', () => {
  it('rejects an empty task list without calling the AI service', async () => {
    const fetcher = vi.fn<typeof fetch>();
    const response = await request(createTestApp(fetcher)).post('/api/schedule-suggestions').send({ tasks: [] });

    expect(response.status).toBe(400);
    expect(response.body.error).toBeTruthy();
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('rejects malformed tasks before calling the AI service', async () => {
    const fetcher = vi.fn<typeof fetch>();
    const response = await request(createTestApp(fetcher)).post('/api/schedule-suggestions').send({ tasks: [{ id: '', title: ' ' }] });

    expect(response.status).toBe(400);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('returns a safe service-unavailable response when credentials are missing', async () => {
    delete process.env.MANUS_API_URL;
    delete process.env.MANUS_API_KEY;
    const response = await request(createTestApp()).post('/api/schedule-suggestions').send({ tasks });

    expect(response.status).toBe(503);
    expect(response.body.error).toMatch(/غير متاحة/);
  });

  it('returns only submitted task IDs and appends IDs omitted by the model', async () => {
    process.env.MANUS_API_URL = 'https://api.example.test/';
    process.env.MANUS_API_KEY = 'test-only-key';
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(modelReply(JSON.stringify({
      orderedIds: ['t-low', 'unknown-id', 't-low'],
      reason: 'ابدأ بالمهمة المرنة.',
    })));
    const response = await request(createTestApp(fetcher)).post('/api/schedule-suggestions').send({ tasks });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ orderedIds: ['t-low', 't-high'], reason: 'ابدأ بالمهمة المرنة.' });
    expect(fetcher).toHaveBeenCalledOnce();
    const [url, options] = fetcher.mock.calls[0];
    expect(url).toBe('https://api.example.test/v1/chat/completions');
    expect(new Headers(options?.headers).get('authorization')).toBe('Bearer test-only-key');
    expect(JSON.parse(String(options?.body)).model).toBe('gpt-5-mini');
  });

  it('maps provider rate limiting to HTTP 429', async () => {
    process.env.MANUS_API_URL = 'https://api.example.test';
    process.env.MANUS_API_KEY = 'test-only-key';
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({ error: { message: 'limited' } }), { status: 429 }));
    const response = await request(createTestApp(fetcher)).post('/api/schedule-suggestions').send({ tasks });

    expect(response.status).toBe(429);
    expect(response.body.error).toBeTruthy();
  });

  it('returns a controlled error for malformed model output', async () => {
    process.env.MANUS_API_URL = 'https://api.example.test';
    process.env.MANUS_API_KEY = 'test-only-key';
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(modelReply('not json'));
    const response = await request(createTestApp(fetcher)).post('/api/schedule-suggestions').send({ tasks });

    expect(response.status).toBe(502);
    expect(response.body.error).toBeTruthy();
  });
});
