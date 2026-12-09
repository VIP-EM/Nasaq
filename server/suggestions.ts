import type { RequestHandler } from 'express';

type SuggestionTask = {
  id: string;
  title: string;
  dueDate: string;
  time: string;
  priority: string;
};

type ModelResponse = {
  error?: { message?: string };
  choices?: Array<{ message?: { content?: string } }>;
};

export function createScheduleSuggestionHandler(fetcher: typeof fetch = fetch): RequestHandler {
  return async (request, response) => {
    const tasks = request.body?.tasks;
    if (!Array.isArray(tasks) || tasks.length < 1 || tasks.length > 100) {
      response.status(400).json({ error: 'أرسل من 1 إلى 100 مهمة للحصول على اقتراح.' });
      return;
    }

    const cleanTasks = tasks.map((task: unknown): SuggestionTask | null => {
      if (!task || typeof task !== 'object') return null;
      const item = task as Record<string, unknown>;
      if (typeof item.id !== 'string' || !item.id.trim() || typeof item.title !== 'string' || !item.title.trim()) return null;
      return {
        id: item.id.slice(0, 80),
        title: item.title.slice(0, 240),
        dueDate: typeof item.dueDate === 'string' ? item.dueDate.slice(0, 20) : '',
        time: typeof item.time === 'string' ? item.time.slice(0, 10) : '',
        priority: ['high', 'medium', 'low'].includes(String(item.priority)) ? String(item.priority) : 'medium',
      };
    });

    if (cleanTasks.some((task) => task === null)) {
      response.status(400).json({ error: 'صيغة المهام غير صالحة.' });
      return;
    }

    const validTasks = cleanTasks as SuggestionTask[];
    const apiUrl = process.env.MANUS_API_URL;
    const apiKey = process.env.MANUS_API_KEY;
    if (!apiUrl || !apiKey) {
      response.status(503).json({ error: 'اقتراحات الذكاء الاصطناعي غير متاحة الآن. يمكنك متابعة ترتيب مهامك يدويًا.' });
      return;
    }

    try {
      const upstream = await fetcher(`${apiUrl.replace(/\/$/, '')}/v1/chat/completions`, {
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
              content: `رتّب هذه المهام حسب الأولوية والموعد، من الأسبق إلى الأبعد: ${JSON.stringify(validTasks)}`,
            },
          ],
          reasoning: { effort: 'minimal' },
          max_completion_tokens: 800,
        }),
      });

      const rawPayload = await upstream.text();
      let payload: ModelResponse;
      try {
        payload = JSON.parse(rawPayload) as ModelResponse;
      } catch {
        console.error('Schedule suggestion service returned non-JSON:', upstream.status);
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
        response.status(502).json({ error: 'لم يصل اقتراح قابل للاستخدام. يمكنك ترتيب مهامك يدويًا.' });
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
          response.status(502).json({ error: 'لم يصل اقتراح قابل للاستخدام. حاول مرة أخرى.' });
          return;
        }
        parsed = JSON.parse(jsonText.slice(firstBrace, lastBrace + 1)) as typeof parsed;
      }

      const allowedIds = new Set(validTasks.map((task) => task.id));
      const orderedIds = Array.isArray(parsed.orderedIds)
        ? [...new Set(parsed.orderedIds.filter((id): id is string => typeof id === 'string' && allowedIds.has(id)))]
        : [];
      for (const task of validTasks) {
        if (!orderedIds.includes(task.id)) orderedIds.push(task.id);
      }

      response.json({
        orderedIds,
        reason: typeof parsed.reason === 'string' ? parsed.reason.slice(0, 240) : 'ابدأ بالأهم والأقرب موعدًا، ثم أكمل ما تبقى بهدوء.',
      });
    } catch (error) {
      console.error('Schedule suggestion request failed:', error instanceof Error ? error.message : 'unknown error');
      response.status(502).json({ error: 'تعذّر الاتصال بخدمة الاقتراحات. حاول لاحقًا.' });
    }
  };
}
