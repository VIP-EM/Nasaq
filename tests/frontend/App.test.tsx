import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../src/App';

beforeEach(() => {
  localStorage.clear();
});

async function addTask(user: ReturnType<typeof userEvent.setup>, title: string, recurrence?: 'daily' | 'weekly') {
  await user.click(screen.getByRole('button', { name: /مهمة جديدة/ }));
  await user.type(screen.getByLabelText('عنوان المهمة'), title);
  if (recurrence) await user.selectOptions(screen.getByLabelText('التكرار'), recurrence);
  await user.click(screen.getByRole('button', { name: /أضف إلى الخطة/ }));
}

describe('واجهة نَسَق', () => {
  it('creates and persists a task in local storage', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await addTask(user, 'مراجعة الخطة');

    expect(screen.getByText('مراجعة الخطة')).toBeInTheDocument();
    const stored = JSON.parse(localStorage.getItem('almorshd.workspace.v2') ?? '{"tasks":[]}').tasks;
    expect(stored).toHaveLength(1);
    expect(stored[0].title).toBe('مراجعة الخطة');

    unmount();
    render(<App />);
    expect(screen.getByText('مراجعة الخطة')).toBeInTheDocument();
  });

  it('creates the next instance when a recurring task is completed', async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTask(user, 'قراءة يومية', 'daily');
    await user.click(screen.getByRole('button', { name: 'إنجاز المهمة' }));

    await waitFor(() => {
      const stored = JSON.parse(localStorage.getItem('almorshd.workspace.v2') ?? '{"tasks":[]}').tasks;
      expect(stored).toHaveLength(2);
      expect(stored.filter((task: { completed: boolean }) => task.completed)).toHaveLength(1);
      expect(new Set(stored.map((task: { seriesId: string }) => task.seriesId)).size).toBe(1);
    });
  });

  it('shows a returned AI suggestion and applies its ordering', async () => {
    const user = userEvent.setup();
    const mockFetch = vi.fn(async (url: string, options?: RequestInit) => {
      if (url === '/api/auth/me') return new Response(JSON.stringify({}), { status: 401 });
      const body = JSON.parse(String(options?.body));
      const orderedIds = body.tasks.map((task: { id: string }) => task.id).reverse();
      return new Response(JSON.stringify({ orderedIds, reason: 'ابدأ بالمهمة ذات الموعد الأقرب.' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });
    vi.stubGlobal('fetch', mockFetch);
    render(<App />);
    await addTask(user, 'المهمة الأولى');
    await addTask(user, 'المهمة الثانية');

    await user.click(screen.getByRole('button', { name: 'اقترح ترتيب اليوم' }));
    expect(await screen.findByText('ابدأ بالمهمة ذات الموعد الأقرب.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /اعتماد الترتيب/ }));

    await waitFor(() => {
      const titles = [...document.querySelectorAll('.task-title')].map((node) => node.textContent);
      expect(titles).toEqual(['المهمة الثانية', 'المهمة الأولى']);
    });
    expect(mockFetch.mock.calls.filter(([url]) => url === '/api/schedule-suggestions')).toHaveLength(1);
  });
});
