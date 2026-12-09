import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft, CalendarDays, Check, CheckCheck,
  ChevronDown, ChevronLeft, ChevronRight, Circle, Clock3, Leaf, ListTodo, LoaderCircle,
  Plus, Repeat2, Sparkles, Trash2, X, Settings2,
} from 'lucide-react';
import { mergeWorkspace, newId, readWorkspace, saveWorkspace, visibleItems, type Priority, type Recurrence, type Task, type WorkspaceState } from './model';
import WorkspaceTools from './WorkspaceTools';

type View = 'day' | 'week';
const weekday = new Intl.DateTimeFormat('ar', { weekday: 'long' });
const fullDate = new Intl.DateTimeFormat('ar', { day: 'numeric', month: 'long', year: 'numeric' });
const shortDate = new Intl.DateTimeFormat('ar', { day: 'numeric', month: 'short' });
const timeFormat = new Intl.DateTimeFormat('ar', { hour: 'numeric', minute: '2-digit' });

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
function parseDate(value: string) {
  return new Date(`${value}T12:00:00`);
}
function todayKey() { return dateKey(new Date()); }
function weekStart(value: string) {
  const date = parseDate(value);
  const sundayBased = date.getDay();
  date.setDate(date.getDate() - ((sundayBased + 6) % 7));
  return date;
}
function shiftDate(value: string, days: number) {
  const date = parseDate(value);
  date.setDate(date.getDate() + days);
  return dateKey(date);
}
function compareTasks(a: Task, b: Task) {
  if (a.completed !== b.completed) return Number(a.completed) - Number(b.completed);
  if (a.rank !== undefined && b.rank !== undefined && a.rank !== b.rank) return a.rank - b.rank;
  if (a.rank !== undefined && b.rank === undefined) return -1;
  if (a.rank === undefined && b.rank !== undefined) return 1;
  const timeCompare = (a.time || '99:99').localeCompare(b.time || '99:99');
  if (timeCompare !== 0) return timeCompare;
  const priorityRank = { high: 0, medium: 1, low: 2 };
  return priorityRank[a.priority] - priorityRank[b.priority] || a.createdAt - b.createdAt;
}
function id() { return newId(); }

function App() {
  const [workspace, setWorkspace] = useState<WorkspaceState>(readWorkspace);
  const tasks = visibleItems(workspace.tasks);
  const setTasks = (change: Task[] | ((current: Task[]) => Task[])) => setWorkspace((current) => ({ ...current, tasks: typeof change === 'function' ? change(visibleItems(current.tasks)) : change }));
  const [user, setUser] = useState<{ openId: string; name: string; email: string } | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [syncStatus, setSyncStatus] = useState('محلي على هذا الجهاز');
  const [workspaceId, setWorkspaceId] = useState<number | null>(null);
  const [revision, setRevision] = useState<number | null>(null);
  const [members, setMembers] = useState<Array<{ openId: string; name: string; email: string; role: string }>>([]);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [view, setView] = useState<View>('day');
  const [editorTask, setEditorTask] = useState<Task | null | undefined>(undefined);
  const [suggestion, setSuggestion] = useState<{ reason: string; orderedIds: string[] } | null>(null);
  const [suggesting, setSuggesting] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => { if (!saveWorkspace(workspace)) setNotice('تعذّر الحفظ على هذا الجهاز. تحقّق من مساحة التخزين المتاحة.'); }, [workspace]);

  const cloudPayload = (state: WorkspaceState) => ({ tasks: state.tasks, projects: state.projects, habits: state.habits, focusSessions: state.focusSessions, templates: state.templates, reminders: state.reminders });
  const loadCloud = async (uid: number | null = null) => {
    const url = uid ? `/api/workspace/state?workspaceId=${uid}` : '/api/workspace/state';
    const response = await fetch(url, { credentials: 'include' });
    if (!response.ok) throw new Error(`تعذّر تحميل مساحة العمل (${response.status})`);
    return await response.json() as { workspaceId: number; revision: number; state: Partial<WorkspaceState> };
  };
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const me = await fetch('/api/auth/me', { credentials: 'include' });
        if (!me.ok) { if (alive) setSyncStatus('محلي على هذا الجهاز'); return; }
        const identity = await me.json() as { user?: { openId: string; name: string; email: string } };
        if (!identity.user) throw new Error('تعذّر التحقق من الحساب');
        const cloud = await loadCloud();
        if (!alive) return;
        const local = readWorkspace();
        const merged = mergeWorkspace(local, cloud.state);
        setUser(identity.user); setWorkspaceId(cloud.workspaceId); setRevision(cloud.revision); setWorkspace(merged);
        setSyncStatus('متصل — جارٍ مزامنة التغييرات');
        const m = await fetch(`/api/workspace/members?workspaceId=${cloud.workspaceId}`, { credentials: 'include' });
        if (m.ok && alive) setMembers(((await m.json()) as { members: typeof members }).members);
      } catch (error) { if (alive) setSyncStatus(error instanceof Error ? `محفوظ محليًا · ${error.message}` : 'محفوظ محليًا'); }
      finally { if (alive) setAuthLoading(false); }
    })();
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!user || workspaceId === null || revision === null || authLoading) return;
    const timer = window.setTimeout(async () => {
      setSyncStatus('جارٍ المزامنة…');
      try {
        let currentRevision = revision;
        let payload = cloudPayload(workspace);
        for (let attempt = 0; attempt < 2; attempt++) {
          const response = await fetch('/api/workspace/state', { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ workspaceId, revision: currentRevision, state: payload }) });
          if (response.ok) { const saved = await response.json() as { revision: number }; setRevision(saved.revision); setSyncStatus('متزامن الآن'); return; }
          if (response.status !== 409 || attempt) throw new Error('تعذّرت المزامنة');
          const latest = await loadCloud(workspaceId);
          const combined = mergeWorkspace(workspace, latest.state); setWorkspace(combined); setRevision(latest.revision); currentRevision = latest.revision; payload = cloudPayload(combined);
        }
      } catch { setSyncStatus('محفوظ محليًا — ستُعاد المحاولة عند الاتصال'); }
    }, 700);
    return () => window.clearTimeout(timer);
  }, [workspace, user, workspaceId, revision, authLoading]);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 3600);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function login() { window.location.assign(`/api/auth/login?returnTo=${encodeURIComponent(location.pathname + location.search)}`); }
  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => undefined);
    setUser(null); setWorkspaceId(null); setRevision(null); setMembers([]); setSyncStatus('محلي على هذا الجهاز');
  }
  async function createInvite(role: 'editor' | 'viewer') {
    const response = await fetch('/api/workspace/invites', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role }) });
    if (!response.ok) throw new Error('تعذّر إنشاء الدعوة');
    const result = await response.json() as { token: string };
    const link = new URL(location.href); link.search = ''; link.hash = ''; link.searchParams.set('invite', result.token); return link.toString();
  }
  async function removeMember(openId: string) {
    const response = await fetch(`/api/workspace/members/${encodeURIComponent(openId)}`, { method: 'DELETE', credentials: 'include' });
    if (!response.ok) throw new Error('تعذّرت إزالة العضو');
    if (workspaceId) { const result = await fetch(`/api/workspace/members?workspaceId=${workspaceId}`, { credentials: 'include' }); if (result.ok) setMembers(((await result.json()) as { members: typeof members }).members); }
  }

  const weekDays = useMemo(() => {
    const monday = weekStart(selectedDate);
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);
      return dateKey(date);
    });
  }, [selectedDate]);
  const selectedTasks = useMemo(() => tasks.filter((task) => task.dueDate === selectedDate).sort(compareTasks), [tasks, selectedDate]);
  const weekTasks = useMemo(() => tasks.filter((task) => weekDays.includes(task.dueDate)).sort(compareTasks), [tasks, weekDays]);
  const doneCount = selectedTasks.filter((task) => task.completed).length;
  const progress = selectedTasks.length ? Math.round((doneCount / selectedTasks.length) * 100) : 0;
  const remainingCount = selectedTasks.length - doneCount;
  const isToday = selectedDate === todayKey();

  function saveTask(input: Omit<Task, 'id' | 'createdAt' | 'completed' | 'seriesId' | 'rank'>, existing?: Task) {
    if (existing) {
      setTasks((current) => current.map((task) => task.id === existing.id
        ? { ...task, ...input, seriesId: input.recurrence ? (task.seriesId ?? task.id) : undefined }
        : task));
      setNotice('تم تحديث المهمة');
    } else {
      setTasks((current) => [...current, {
        ...input,
        id: id(),
        seriesId: input.recurrence ? id() : undefined,
        createdAt: Date.now(),
        completed: false,
      }]);
      setNotice('أُضيفت المهمة إلى خطتك');
    }
    setSuggestion(null);
    setEditorTask(undefined);
  }

  function toggleTask(task: Task) {
    setTasks((current) => {
      const updated = current.map((item) => item.id === task.id ? { ...item, completed: !item.completed } : item);
      if (!task.completed && task.recurrence) {
        const nextDate = shiftDate(task.dueDate, task.recurrence === 'daily' ? 1 : 7);
        const alreadyScheduled = current.some((item) => item.seriesId === task.seriesId && item.dueDate === nextDate);
        if (!alreadyScheduled) {
          updated.push({
            ...task,
            id: id(),
            dueDate: nextDate,
            completed: false,
            createdAt: Date.now(),
            rank: undefined,
          });
        }
      }
      return updated;
    });
    setSuggestion(null);
    if (!task.completed && task.recurrence) setNotice('أُنجزت المهمة وأُضيف موعدها القادم');
  }

  function deleteTask(task: Task) {
    setTasks((current) => current.filter((item) => item.id !== task.id));
    setSuggestion(null);
    setNotice('حُذفت المهمة');
  }

  async function requestSuggestion() {
    const incomplete = selectedTasks.filter((task) => !task.completed);
    if (!incomplete.length) {
      setNotice('أضف مهمة غير مكتملة أولًا للحصول على اقتراح');
      return;
    }
    setSuggesting(true);
    setSuggestion(null);
    try {
      const response = await fetch('/api/schedule-suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks: incomplete.map(({ id: taskId, title, dueDate, time, priority }) => ({ id: taskId, title, dueDate, time, priority })) }),
      });
      const result = await response.json() as { orderedIds?: string[]; reason?: string; error?: string };
      if (!response.ok) throw new Error(result.error ?? 'تعذّر إعداد الاقتراح');
      if (!Array.isArray(result.orderedIds) || result.orderedIds.length === 0) throw new Error('لم يصل ترتيب قابل للاستخدام');
      setSuggestion({ orderedIds: result.orderedIds, reason: result.reason ?? 'ابدأ بالأهم والأقرب موعدًا.' });
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'تعذّر إعداد الاقتراح');
    } finally {
      setSuggesting(false);
    }
  }

  function applySuggestion() {
    if (!suggestion) return;
    const rankById = new Map(suggestion.orderedIds.map((taskId, index) => [taskId, index]));
    setTasks((current) => current.map((task) => rankById.has(task.id) ? { ...task, rank: rankById.get(task.id) } : task));
    setSuggestion(null);
    setNotice('تم ترتيب مهام اليوم بحسب الاقتراح');
  }

  function changeDate(delta: number) {
    setSelectedDate((date) => shiftDate(date, delta * (view === 'day' ? 1 : 7)));
    setSuggestion(null);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="نَسَق، الصفحة الرئيسية">
          <span className="brand-icon"><Leaf size={21} strokeWidth={2.1} /></span>
          <span className="brand-name">نَسَق<span className="brand-dot">.</span></span>
        </a>
        <div className="topbar-center"><span className="status-dot" /> {authLoading ? 'جارٍ التحقق…' : syncStatus}</div>
        <button className="avatar" type="button" title="الحساب وأدوات مساحة العمل" aria-label="الحساب وأدوات مساحة العمل" onClick={() => setToolsOpen(true)}>{user?.name?.trim()?.[0] ?? <Settings2 size={17} />}</button>
      </header>

      <main className="main-content" id="home">
        <section className="welcome-row">
          <div>
            <p className="eyebrow">{weekday.format(parseDate(selectedDate))}، {fullDate.format(parseDate(selectedDate))}</p>
            <h1>{isToday ? 'يومك يبدأ بخطوة' : 'خطتك على مهل'}</h1>
            <p className="welcome-subtitle">رتّب ما يهمك، واترك مساحة لما يأتي.</p>
          </div>
          <button className="primary-button add-main" onClick={() => setEditorTask(null)}>
            <Plus size={18} /> <span>مهمة جديدة</span>
          </button>
        </section>

        <section className="summary-strip" aria-label="ملخص اليوم">
          <div className="summary-item summary-focus">
            <div className="summary-icon"><ListTodo size={19} /></div>
            <div><span className="summary-label">مهام اليوم</span><strong>{selectedTasks.length}<small> مهمة</small></strong></div>
          </div>
          <div className="summary-divider" />
          <div className="summary-item">
            <div className="summary-icon done-icon"><CheckCheck size={19} /></div>
            <div><span className="summary-label">أُنجزت</span><strong>{doneCount}<small> من {selectedTasks.length}</small></strong></div>
          </div>
          <div className="summary-divider" />
          <div className="summary-item summary-progress-item">
            <div className="progress-ring" style={{ '--progress': `${progress * 3.6}deg` } as React.CSSProperties}><span>{progress}<small>%</small></span></div>
            <div><span className="summary-label">تقدّمك</span><strong className="progress-copy">{remainingCount ? `باقي ${remainingCount} ${remainingCount === 1 ? 'مهمة' : 'مهام'}` : selectedTasks.length ? 'أحسنت، اكتمل يومك' : 'ابدأ بمهمة واحدة'}</strong></div>
          </div>
          <div className="summary-phrase"><span className="sun-mark">✳</span><span>خطوة صغيرة<br /><b>تصنع فرقًا كبيرًا.</b></span></div>
        </section>

        <section className="workspace">
          <div className="planner-column">
            <div className="planner-heading">
              <div className="view-switch" role="tablist" aria-label="طريقة عرض الخطة">
                <button className={view === 'day' ? 'active' : ''} role="tab" aria-selected={view === 'day'} onClick={() => { setView('day'); setSuggestion(null); }}>اليوم</button>
                <button className={view === 'week' ? 'active' : ''} role="tab" aria-selected={view === 'week'} onClick={() => { setView('week'); setSuggestion(null); }}>الأسبوع</button>
              </div>
              <div className="date-controls">
                <button className="icon-button" onClick={() => changeDate(1)} aria-label="الفترة التالية"><ChevronRight size={18} /></button>
                <span>{view === 'day' ? (isToday ? 'اليوم' : shortDate.format(parseDate(selectedDate))) : `${shortDate.format(parseDate(weekDays[0]))} — ${shortDate.format(parseDate(weekDays[6]))}`}</span>
                <button className="icon-button" onClick={() => changeDate(-1)} aria-label="الفترة السابقة"><ChevronLeft size={18} /></button>
                {!isToday && <button className="today-link" onClick={() => setSelectedDate(todayKey())}>اليوم</button>}
              </div>
            </div>

            {view === 'day' ? (
              <div className="day-panel">
                <div className="day-panel-heading">
                  <div><span className="panel-kicker">{isToday ? 'خطتك لليوم' : weekday.format(parseDate(selectedDate))}</span><h2>{isToday ? 'على قدر وقتك' : fullDate.format(parseDate(selectedDate))}</h2></div>
                  <span className="task-count-pill">{selectedTasks.length} مهام</span>
                </div>
                {selectedTasks.length ? (
                  <div className="task-list">
                    {selectedTasks.map((task) => <TaskRow key={task.id} task={task} onToggle={toggleTask} onEdit={() => setEditorTask(task)} onDelete={() => deleteTask(task)} />)}
                    <button className="add-inline" onClick={() => setEditorTask(null)}><Plus size={16} /> أضف مهمة أخرى</button>
                  </div>
                ) : (
                  <div className="empty-state">
                    <span className="empty-leaf"><Leaf size={24} /></span>
                    <h3>مساحة ليومك</h3>
                    <p>لا توجد مهام بعد. ابدأ بإضافة ما تريد إنجازه.</p>
                    <button className="secondary-button" onClick={() => setEditorTask(null)}><Plus size={16} /> أضف أول مهمة</button>
                  </div>
                )}
              </div>
            ) : (
              <div className="week-panel">
                <div className="week-days-row">
                  {weekDays.map((day) => {
                    const date = parseDate(day);
                    const dayTasks = weekTasks.filter((task) => task.dueDate === day);
                    const done = dayTasks.filter((task) => task.completed).length;
                    return <button key={day} className={`week-day ${selectedDate === day ? 'selected' : ''} ${day === todayKey() ? 'is-today' : ''}`} onClick={() => { setSelectedDate(day); setView('day'); }}>
                      <span>{new Intl.DateTimeFormat('ar', { weekday: 'short' }).format(date)}</span>
                      <strong>{new Intl.DateTimeFormat('ar', { day: 'numeric' }).format(date)}</strong>
                      <small>{dayTasks.length ? `${done}/${dayTasks.length} منجزة` : 'بلا مهام'}</small>
                      <i className={dayTasks.length && done === dayTasks.length ? 'day-dots complete' : 'day-dots'} />
                    </button>;
                  })}
                </div>
                <div className="week-list-header"><div><span className="panel-kicker">نظرة قريبة</span><h2>أيامك هذا الأسبوع</h2></div><button className="add-small" onClick={() => setEditorTask(null)}><Plus size={16} /> مهمة</button></div>
                <div className="week-list">
                  {weekDays.map((day) => {
                    const dayTasks = weekTasks.filter((task) => task.dueDate === day);
                    if (!dayTasks.length) return null;
                    return <div className="week-group" key={day}>
                      <button className="week-group-date" onClick={() => { setSelectedDate(day); setView('day'); }}><span>{weekday.format(parseDate(day))}</span><small>{shortDate.format(parseDate(day))}</small></button>
                      <div className="week-group-tasks">{dayTasks.map((task) => <TaskRow compact key={task.id} task={task} onToggle={toggleTask} onEdit={() => setEditorTask(task)} onDelete={() => deleteTask(task)} />)}</div>
                    </div>;
                  })}
                  {!weekTasks.length && <div className="week-empty"><CalendarDays size={21} /><span>أسبوع جديد، وخيارات كثيرة. أضف مهمتك الأولى.</span><button onClick={() => setEditorTask(null)}>إضافة مهمة <ArrowLeft size={15} /></button></div>}
                </div>
              </div>
            )}
          </div>

          <aside className="side-column">
            <div className="ai-card">
              <div className="ai-card-top"><span className="ai-icon"><Sparkles size={19} /></span><span className="ai-tag">رفيقك الذكي</span></div>
              <h2>ترتيب أوضح،<br />بذهن أهدأ.</h2>
              <p>دع نَسَق يقترح لك ترتيبًا عمليًا، بحسب الأولوية والموعد.</p>
              <button className="ai-button" onClick={requestSuggestion} disabled={suggesting || selectedTasks.every((task) => task.completed)}>
                {suggesting ? <><LoaderCircle className="spin" size={16} /> أفكر في ترتيب مناسب…</> : <><Sparkles size={16} /> اقترح ترتيب اليوم</>}
              </button>
              <span className="ai-privacy">لن تُشارك بياناتك إلا عند طلب الاقتراح.</span>
              {suggestion && <div className="suggestion-result"><p>{suggestion.reason}</p><button onClick={applySuggestion}>اعتماد الترتيب <ArrowLeft size={15} /></button></div>}
            </div>

            <div className="week-peek-card">
              <div className="card-title-row"><div><span className="panel-kicker">مساحة للتوازن</span><h3>هذا الأسبوع</h3></div><CalendarDays size={18} /></div>
              <div className="week-peek-line"><span>المهام المنجزة</span><b>{weekTasks.filter((task) => task.completed).length} <small>/ {weekTasks.length}</small></b></div>
              <div className="mini-progress"><span style={{ width: `${weekTasks.length ? (weekTasks.filter((task) => task.completed).length / weekTasks.length) * 100 : 0}%` }} /></div>
              <p>{weekTasks.length ? 'التقدّم يتكوّن من خطوات هادئة.' : 'ابدأ بخطوة واحدة، والباقي يتضح.'}</p>
            </div>

            <div className="gentle-note"><span className="note-spark">✳</span><p>ليس المطلوب أن تنجز كل شيء، بل أن تبدأ <b>بالشيء الأهم.</b></p></div>
          </aside>
        </section>
      </main>

      <footer className="footer"><span>نَسَق</span><span>تخطيط هادئ، ليوم أوضح</span><span><span className="footer-dot" /> {user ? 'تتم مزامنة بيانات مساحة العمل' : 'بياناتك محفوظة محليًا على هذا الجهاز'}</span></footer>

      <WorkspaceTools open={toolsOpen} onClose={() => setToolsOpen(false)} state={workspace} onUpdate={setWorkspace} user={user} syncStatus={syncStatus} onLogin={login} onLogout={() => void logout()} workspaceId={workspaceId} members={members} onCreateInvite={createInvite} onRemoveMember={removeMember} />
      {editorTask !== undefined && <TaskEditor initial={editorTask} defaultDate={selectedDate} onClose={() => setEditorTask(undefined)} onSave={saveTask} />}
      {notice && <div className="toast" role="status"><Check size={16} />{notice}<button onClick={() => setNotice('')} aria-label="إغلاق"><X size={14} /></button></div>}
    </div>
  );
}

function TaskRow({ task, onToggle, onEdit, onDelete, compact = false }: {
  task: Task;
  onToggle: (task: Task) => void;
  onEdit: () => void;
  onDelete: () => void;
  compact?: boolean;
}) {
  return (
    <article className={`task-row ${task.completed ? 'completed' : ''} ${compact ? 'compact' : ''}`}>
      <button className="task-check" aria-label={task.completed ? 'إعادة فتح المهمة' : 'إنجاز المهمة'} onClick={() => onToggle(task)}>{task.completed ? <span className="checked-circle"><Check size={14} /></span> : <Circle size={21} />}</button>
      <button className="task-main" onClick={onEdit} aria-label={`تعديل ${task.title}`}>
        <span className="task-title">{task.title}</span>
        <span className="task-meta">
          {task.time && <span><Clock3 size={13} />{timeFormat.format(new Date(`2000-01-01T${task.time}:00`))}</span>}
          <span className={`priority priority-${task.priority}`}>{task.priority === 'high' ? 'أولوية عالية' : task.priority === 'low' ? 'أولوية منخفضة' : 'أولوية متوسطة'}</span>
          {task.recurrence && <span className="repeat-meta"><Repeat2 size={12} />{task.recurrence === 'daily' ? 'يوميًا' : 'أسبوعيًا'}</span>}
        </span>
      </button>
      {!compact && <div className="task-actions"><button onClick={onEdit} title="تعديل" aria-label="تعديل المهمة"><ChevronDown size={16} /></button><button onClick={onDelete} title="حذف" aria-label="حذف المهمة"><Trash2 size={15} /></button></div>}
      {compact && <span className={`compact-priority priority-${task.priority}`} aria-label="الأولوية">●</span>}
    </article>
  );
}

function TaskEditor({ initial, defaultDate, onClose, onSave }: {
  initial: Task | null;
  defaultDate: string;
  onClose: () => void;
  onSave: (task: Omit<Task, 'id' | 'createdAt' | 'completed' | 'seriesId' | 'rank'>, existing?: Task) => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [dueDate, setDueDate] = useState(initial?.dueDate ?? defaultDate);
  const [time, setTime] = useState(initial?.time ?? '');
  const [priority, setPriority] = useState<Priority>(initial?.priority ?? 'medium');
  const [recurrence, setRecurrence] = useState<Recurrence>(initial?.recurrence ?? null);
  const [error, setError] = useState('');

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) { setError('اكتب عنوانًا قصيرًا للمهمة.'); return; }
    onSave({ title: title.trim(), notes: notes.trim(), dueDate, time, priority, recurrence }, initial ?? undefined);
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="editor-modal" role="dialog" aria-modal="true" aria-labelledby="editor-title">
        <div className="modal-heading"><div><span className="panel-kicker">مساحة جديدة في خطتك</span><h2 id="editor-title">{initial ? 'تعديل المهمة' : 'مهمة جديدة'}</h2></div><button className="modal-close" onClick={onClose} aria-label="إغلاق"><X size={19} /></button></div>
        <form onSubmit={submit}>
          <label className="field-label" htmlFor="task-title">عنوان المهمة</label>
          <input id="task-title" autoFocus maxLength={120} placeholder="مثال: مراجعة خطة الأسبوع" value={title} onChange={(event) => { setTitle(event.target.value); setError(''); }} />
          <label className="field-label" htmlFor="task-notes">ملاحظات <span>اختياري</span></label>
          <textarea id="task-notes" rows={2} maxLength={400} placeholder="تفاصيل تساعدك عندما تبدأ…" value={notes} onChange={(event) => setNotes(event.target.value)} />
          <div className="form-row">
            <div className="field-group"><label className="field-label" htmlFor="task-date">الموعد</label><input id="task-date" type="date" required value={dueDate} onChange={(event) => setDueDate(event.target.value)} /></div>
            <div className="field-group"><label className="field-label" htmlFor="task-time">الوقت <span>اختياري</span></label><input id="task-time" type="time" value={time} onChange={(event) => setTime(event.target.value)} /></div>
          </div>
          <label className="field-label">الأولوية</label>
          <div className="priority-options" role="group" aria-label="اختيار الأولوية">
            {(['high', 'medium', 'low'] as Priority[]).map((value) => <button key={value} type="button" className={`priority-option ${priority === value ? 'selected' : ''} priority-${value}`} onClick={() => setPriority(value)}><span />{value === 'high' ? 'عالية' : value === 'low' ? 'منخفضة' : 'متوسطة'}</button>)}
          </div>
          <label className="field-label" htmlFor="task-recurrence">التكرار</label>
          <select id="task-recurrence" value={recurrence ?? ''} onChange={(event) => setRecurrence((event.target.value || null) as Recurrence)}>
            <option value="">بدون تكرار</option><option value="daily">كل يوم</option><option value="weekly">كل أسبوع</option>
          </select>
          <p className="recurrence-hint"><Repeat2 size={14} /> عند إنجاز مهمة متكررة، سيُضاف موعدها القادم تلقائيًا.</p>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="form-actions"><button className="cancel-button" type="button" onClick={onClose}>إلغاء</button><button className="primary-button" type="submit">{initial ? 'حفظ التعديل' : 'أضف إلى الخطة'} <ArrowLeft size={16} /></button></div>
        </form>
      </section>
    </div>
  );
}

export default App;
