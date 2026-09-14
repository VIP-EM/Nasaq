export const chapters = [
  { id: 'overview', title: 'نظرة عامة', icon: '📋', color: 'emerald' },
  { id: 'features', title: 'الميزات الأساسية', icon: '⭐', color: 'blue' },
  { id: 'ux', title: 'تجربة المستخدم', icon: '🎨', color: 'purple' },
  { id: 'architecture', title: 'المعمارية التقنية', icon: '🏗️', color: 'orange' },
  { id: 'scheduler', title: 'محرك الجدولة', icon: '⚙️', color: 'emerald' },
  { id: 'ai-agent', title: 'الوكيل الذكي', icon: '🤖', color: 'blue' },
  { id: 'permissions', title: 'الصلاحيات والأمان', icon: '🔒', color: 'orange' },
  { id: 'limitations', title: 'حدود واقعية', icon: '⚡', color: 'purple' },
  { id: 'roadmap', title: 'خارطة الطريق', icon: '🗺️', color: 'emerald' },
];

export const coreFeatures = [
  { num: 1, name: 'شاشة "الآن"', desc: 'تعرض المهمة الحالية + التالية فقط، لا تشتت المستخدم', icon: '👁️' },
  { num: 2, name: 'محرك الجدولة', desc: 'يبني اليوم تلقائياً من المهام + الصلاة + الانتقالات', icon: '🔄' },
  { num: 3, name: 'أوقات الصلاة', desc: 'تُحسب رياضياً حسب الموقع والمذهب (بدون API خارجي)', icon: '🕌' },
  { num: 4, name: 'إعادة الحساب الفوري', desc: 'لو تأخرت، يعيد ترتيب باقي اليوم تلقائياً', icon: '⚡' },
  { num: 5, name: 'الأولويات الذكية', desc: 'يحلل المواعيد، الطاقة، الأثر، والمرونة ليرتب المهام', icon: '🧠' },
  { num: 6, name: 'التذكيرات', desc: 'إشعار قبل كل خطوة بصوت مميز حسب النوع', icon: '🔔' },
  { num: 7, name: 'تتبع العادات', desc: 'Streaks للمهام المتكررة (قراءة، تمرين، قرآن)', icon: '📊' },
];

export const aiFeatures = [
  { num: 1, name: 'فهم اللغة الطبيعية', desc: '"أبي أقرأ 300 صفحة خلال شهر" → يبني خطة تلقائية', icon: '💬' },
  { num: 2, name: 'تحليل الأولويات', desc: 'يستنتج الأهم من الإشارات لا من سؤال المستخدم', icon: '🎯' },
  { num: 3, name: 'توليد المحتوى', desc: 'يكتب رسائل مخصصة (جمعة مباركة، تهنئة، تذكير)', icon: '✍️' },
  { num: 4, name: 'الجدولة التلقائية', desc: '"أرسل لأبوي جمعة مباركة كل جمعة 7 صباحاً"', icon: '📅' },
  { num: 5, name: 'الوكيل التنفيذي', desc: 'يستدعي Tools لتنفيذ مهام فعلية (رسائل، تعديلات، حجوزات)', icon: '🤖' },
];

export const integrations = [
  { name: 'Google Calendar', status: 'full', note: 'دعم كامل عبر API رسمي' },
  { name: 'Telegram', status: 'full', note: 'عبر Bot API رسمي' },
  { name: 'SMS', status: 'full', note: 'عبر صلاحية الجهاز' },
  { name: 'Gmail', status: 'full', note: 'عبر API رسمي' },
  { name: 'WhatsApp', status: 'limited', note: 'محدود (Business API فقط، يحتاج شركة موثقة)' },
  { name: 'Twilio Voice', status: 'limited', note: 'ممكن تقنياً، لكن فيه إشكال أخلاقي' },
  { name: 'ElevenLabs', status: 'limited', note: 'ممكن لكن يحتاج موافقة صريحة' },
];

export const techStack = [
  { component: 'تطبيق الموبايل', tech: 'Flutter (أندرويد + iOS)', icon: '📱' },
  { component: 'قاعدة البيانات المحلية', tech: 'SQLite / Drift', icon: '💾' },
  { component: 'الإشعارات', tech: 'flutter_local_notifications', icon: '🔔' },
  { component: 'أوقات الصلاة', tech: 'adhan_dart (حساب محلي)', icon: '🕌' },
  { component: 'الموقع', tech: 'geolocator', icon: '📍' },
  { component: 'Backend', tech: 'Node.js + FastAPI', icon: '🖥️' },
  { component: 'AI', tech: 'Claude API / OpenAI API', icon: '🧠' },
  { component: 'قاعدة البيانات السحابية', tech: 'PostgreSQL', icon: '🗄️' },
  { component: 'الجدولة', tech: 'Cron / BullMQ', icon: '⏰' },
  { component: 'التكاملات', tech: 'Telegram Bot API, Google API, Twilio', icon: '🔗' },
];

export const prioritySignals = [
  { signal: 'الموعد النهائي قريب', weight: 'عالي جداً', color: 'red', percent: 95 },
  { signal: 'الارتباط بشخص مهم', weight: 'عالي', color: 'orange', percent: 80 },
  { signal: 'التكرار اليومي', weight: 'متوسط', color: 'blue', percent: 60 },
  { signal: 'الطاقة المطلوبة', weight: 'يحدد التوقيت', color: 'purple', percent: 50 },
  { signal: 'المرونة (ثابت vs مرن)', weight: 'يحدد الترتيب', color: 'green', percent: 45 },
  { signal: 'الأثر طويل المدى', weight: 'متوسط', color: 'teal', percent: 55 },
];

export const aiTools = [
  { name: 'add_task', desc: 'يضيف مهمة للجدول', icon: '➕' },
  { name: 'reschedule_day', desc: 'يعيد ترتيب اليوم عند التأخير', icon: '🔄' },
  { name: 'get_prayer_times', desc: 'يجلب أوقات الصلاة', icon: '🕌' },
  { name: 'schedule_message', desc: 'يجدول رسالة متكررة', icon: '📩' },
  { name: 'send_message_now', desc: 'يرسل رسالة فورية', icon: '📨' },
];

export const roadmap = [
  { phase: 1, title: 'الأساس', duration: '4 أسابيع', tasks: ['جدول + صلاة + إشعارات', 'شاشة الآن', 'محرك الجدولة', 'أوقات الصلاة'], color: 'emerald' },
  { phase: 2, title: 'الذكاء', duration: '3 أسابيع', tasks: ['LLM يفهم الطلبات', 'يرتب الأولويات', 'تحليل الإشارات'], color: 'blue' },
  { phase: 3, title: 'الأتمتة', duration: '3 أسابيع', tasks: ['رسائل مجدولة', 'Telegram أولاً', 'قوالب ذكية'], color: 'purple' },
  { phase: 4, title: 'التوسع', duration: '4 أسابيع', tasks: ['Google Calendar', 'SMS', 'مكالمات'], color: 'orange' },
  { phase: 5, title: 'التلميع', duration: 'مستمر', tasks: ['تعلّم من سلوكك', 'اقتراحات', 'تحسين مستمر'], color: 'pink' },
];

export const mvpWeeks = [
  { week: 1, task: 'تصميم الشاشات + نموذج البيانات' },
  { week: 2, task: 'إدخال المهام + الجدول اليومي اليدوي' },
  { week: 3, task: 'محرك الجدولة + أوقات الصلاة' },
  { week: 4, task: 'الإشعارات + شاشة "الآن"' },
  { week: 5, task: 'إعادة الحساب عند التأخير + اختبار' },
  { week: 6, task: 'تحسينات + تجربة شخصية' },
];

export const dailySchedule = [
  { time: '04:12', task: 'صلاة الفجر', type: 'prayer', duration: '20 د', isAnchor: true },
  { time: '04:35', task: 'تمرين', type: 'task', duration: '30 د', isAnchor: false },
  { time: '05:10', task: 'إفطار + تجهيز', type: 'task', duration: '35 د', isAnchor: false },
  { time: '05:50', task: 'انتقال للجامعة', type: 'transition', duration: '25 د', isAnchor: false },
  { time: '06:15', task: 'محاضرة 1', type: 'fixed', duration: '90 د', isAnchor: false },
  { time: '07:45', task: 'فراغ → مذاكرة', type: 'flexible', duration: '40 د', isAnchor: false },
  { time: '08:30', task: 'محاضرة 2', type: 'fixed', duration: '90 د', isAnchor: false },
  { time: '12:20', task: 'صلاة الظهر', type: 'prayer', duration: '20 د', isAnchor: true },
  { time: '13:00', task: 'غداء + راحة', type: 'task', duration: '45 د', isAnchor: false },
  { time: '14:00', task: 'مذاكرة', type: 'flexible', duration: '60 د', isAnchor: false },
];

export const limitations = [
  { want: 'يرتب مهامك بذكاء', possible: true, note: 'سهل' },
  { want: 'يحلل الأولويات تلقائياً', possible: true, note: 'ممكن' },
  { want: 'يرسل "جمعة مباركة"', possible: true, note: 'عبر SMS/Telegram' },
  { want: 'عبر WhatsApp', possible: 'limited', note: 'Business API فقط' },
  { want: 'يتصل ويكلم أبوك بصوتك', possible: 'limited', note: 'إشكال أخلاقي/قانوني' },
  { want: '"وصول كامل" مفتوح', possible: false, note: 'خطر - استخدم Scoped Permissions' },
];
