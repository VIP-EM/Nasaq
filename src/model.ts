export type Priority = 'high' | 'medium' | 'low';
export type Recurrence = 'daily' | 'weekly' | null;

export type Subtask = { id: string; title: string; completed: boolean };
export type Task = {
  id: string;
  seriesId?: string;
  title: string;
  notes: string;
  dueDate: string;
  time: string;
  priority: Priority;
  recurrence: Recurrence;
  completed: boolean;
  completedAt?: number;
  createdAt: number;
  updatedAt?: number;
  deletedAt?: number;
  rank?: number;
  projectId?: string;
  tags?: string[];
  estimateMinutes?: number;
  subtasks?: Subtask[];
  reminderAt?: string;
};

export type Project = { id: string; name: string; color: string; createdAt: number; updatedAt: number; deletedAt?: number };
export type Habit = { id: string; name: string; color: string; createdAt: number; updatedAt: number; completedDates: string[]; deletedAt?: number };
export type FocusSession = { id: string; taskId?: string; startedAt: number; endedAt?: number; durationMinutes: number; completed: boolean; updatedAt?: number; deletedAt?: number };
export type TaskTemplate = { id: string; name: string; tasks: Array<Pick<Task, 'title' | 'priority' | 'estimateMinutes'>>; createdAt: number; updatedAt: number; deletedAt?: number };
export type AppReminder = { id: string; taskId: string; fireAt: number; title: string; enabled: boolean; updatedAt: number; deletedAt?: number };

export type WorkspaceState = {
  schemaVersion: 2;
  tasks: Task[];
  projects: Project[];
  habits: Habit[];
  focusSessions: FocusSession[];
  templates: TaskTemplate[];
  reminders: AppReminder[];
  preferences: { dayStart: number; dayEnd: number; focusMinutes: number; breakMinutes: number };
};

const STORAGE_KEY = 'almorshd.workspace.v2';
const OLD_TASKS_KEY = 'almorshd.tasks.v1';
const emptyState = (): WorkspaceState => ({ schemaVersion: 2, tasks: [], projects: [], habits: [], focusSessions: [], templates: [], reminders: [], preferences: { dayStart: 8, dayEnd: 18, focusMinutes: 25, breakMinutes: 5 } });
const isRecord = (value: unknown): value is Record<string, unknown> => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const isTask = (value: unknown): value is Task => isRecord(value) && typeof value.id === 'string' && typeof value.title === 'string' && typeof value.dueDate === 'string';

export function readWorkspace(): WorkspaceState {
  if (typeof localStorage === 'undefined') return emptyState();
  try {
    const current: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    if (isRecord(current) && current.schemaVersion === 2 && Array.isArray(current.tasks)) {
      return { ...emptyState(), ...current, tasks: current.tasks.filter(isTask) } as WorkspaceState;
    }
    const old: unknown = JSON.parse(localStorage.getItem(OLD_TASKS_KEY) ?? '[]');
    const state = emptyState();
    if (Array.isArray(old)) state.tasks = old.filter(isTask).map((task) => ({ ...task, tags: [], subtasks: [], estimateMinutes: 30 }));
    return state;
  } catch { return emptyState(); }
}

export function saveWorkspace(state: WorkspaceState) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); return true; }
  catch { return false; }
}

export function mergeWorkspace(local: WorkspaceState, remote: Partial<WorkspaceState>): WorkspaceState {
  const result = { ...emptyState(), ...remote } as WorkspaceState;
  for (const key of ['tasks', 'projects', 'habits', 'focusSessions', 'templates', 'reminders'] as const) {
    const map = new Map<string, (typeof result)[typeof key][number]>();
    for (const item of [...(remote[key] ?? []), ...local[key]]) {
      const previous = map.get(item.id);
      const itemTime = 'updatedAt' in item && typeof item.updatedAt === 'number' ? item.updatedAt : ('createdAt' in item && typeof item.createdAt === 'number' ? item.createdAt : 0);
      const previousTime = previous && 'updatedAt' in previous && typeof previous.updatedAt === 'number' ? previous.updatedAt : previous && 'createdAt' in previous && typeof previous.createdAt === 'number' ? previous.createdAt : 0;
      if (!previous || itemTime >= previousTime) map.set(item.id, item as (typeof result)[typeof key][number]);
    }
    (result[key] as unknown[]) = [...map.values()];
  }
  result.preferences = { ...local.preferences, ...remote.preferences };
  return result;
}

export function newId() { return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`; }
export function visibleItems<T extends { deletedAt?: number }>(items: T[]) { return items.filter((item) => !item.deletedAt); }
