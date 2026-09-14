import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { chapters, coreFeatures, aiFeatures, integrations, techStack, prioritySignals, aiTools, roadmap, mvpWeeks, dailySchedule, limitations } from './data';

function App() {
  const [activeSection, setActiveSection] = useState('overview');
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
      const sections = chapters.map(c => document.getElementById(c.id));
      const scrollPos = window.scrollY + 200;
      for (let i = sections.length - 1; i >= 0; i--) {
        const section = sections[i];
        if (section && section.offsetTop <= scrollPos) {
          setActiveSection(chapters[i].id);
          break;
        }
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      setMobileMenuOpen(false);
    }
  };

  return (
    <div className="min-h-screen relative">
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-slate-900/95 backdrop-blur-md shadow-lg shadow-black/20' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-emerald-500/30">
                د
              </div>
              <span className="text-white font-bold text-lg hidden sm:block">المرشد اليومي</span>
            </div>
            
            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-1">
              {chapters.map(chapter => (
                <button
                  key={chapter.id}
                  onClick={() => scrollToSection(chapter.id)}
                  className={`px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
                    activeSection === chapter.id
                      ? 'bg-emerald-500/20 text-emerald-300 font-medium'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {chapter.title}
                </button>
              ))}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-slate-900/98 backdrop-blur-md border-t border-slate-700/50"
            >
              <div className="px-4 py-3 space-y-1">
                {chapters.map(chapter => (
                  <button
                    key={chapter.id}
                    onClick={() => scrollToSection(chapter.id)}
                    className={`block w-full text-right px-4 py-3 rounded-lg text-sm transition-all ${
                      activeSection === chapter.id
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <span className="ml-2">{chapter.icon}</span>
                    {chapter.title}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Hero Section */}
      <HeroSection />

      {/* Content Sections */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <OverviewSection />
        <FeaturesSection />
        <UXSection />
        <ArchitectureSection />
        <SchedulerSection />
        <AIAgentSection />
        <PermissionsSection />
        <LimitationsSection />
        <RoadmapSection />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-900/50 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-slate-500 text-sm">المرشد اليومي — تطبيق ذكي يقودك خطوة بخطوة خلال يومك</p>
          <p className="text-slate-600 text-xs mt-2">وثيقة المشروع v1.0</p>
        </div>
      </footer>
    </div>
  );
}

function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Background Effects */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>
      
      {/* Grid Pattern */}
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
        backgroundSize: '50px 50px'
      }}></div>

      <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm mb-8">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            وثيقة المشروع
          </div>
          
          <h1 className="text-5xl sm:text-7xl font-black text-white mb-6 leading-tight">
            المرشد اليومي
            <span className="block text-3xl sm:text-4xl font-bold bg-gradient-to-l from-emerald-300 to-blue-300 bg-clip-text text-transparent mt-2">
              Daily Guide
            </span>
          </h1>
          
          <p className="text-xl sm:text-2xl text-slate-300 mb-8 leading-relaxed max-w-3xl mx-auto">
            تطبيق ذكي يقود المستخدم خطوة بخطوة خلال يومه، يبني جدوله تلقائياً بناءً على مهامه الثابتة والمرنة، يدمج أوقات الصلاة كمراسي زمنية
          </p>
          
          <div className="flex flex-wrap justify-center gap-4 mb-12">
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-slate-300">
              <span>🧠</span> ذكاء اصطناعي
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-slate-300">
              <span>🕌</span> أوقات الصلاة
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-slate-300">
              <span>📅</span> جدولة ذكية
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-slate-300">
              <span>🤖</span> وكيل تنفيذي
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <button
            onClick={() => document.getElementById('overview')?.scrollIntoView({ behavior: 'smooth' })}
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-l from-emerald-500 to-emerald-600 text-white font-bold text-lg shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 transition-all duration-300 hover:scale-105"
          >
            استكشف المشروع
            <svg className="w-5 h-5 rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </button>
        </motion.div>
      </div>
    </section>
  );
}

function SectionTitle({ icon, title, subtitle, id }: { icon: string; title: string; subtitle: string; id: string }) {
  return (
    <div id={id} className="scroll-mt-20 mb-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-3 mb-3">
          <span className="text-3xl">{icon}</span>
          <h2 className="text-3xl sm:text-4xl font-black text-white">{title}</h2>
        </div>
        <p className="text-slate-400 text-lg">{subtitle}</p>
        <div className="mt-4 h-1 w-20 rounded-full bg-gradient-to-l from-emerald-400 to-blue-400"></div>
      </motion.div>
    </div>
  );
}

function OverviewSection() {
  return (
    <section className="py-20">
      <SectionTitle id="overview" icon="📋" title="نظرة عامة على المشروع" subtitle="الرؤية والمشكلة والحل" />
      
      <div className="grid md:grid-cols-2 gap-8">
        {/* Vision */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="p-6 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 border border-emerald-500/20"
        >
          <h3 className="text-xl font-bold text-emerald-300 mb-4 flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-sm">🔭</span>
            الرؤية
          </h3>
          <p className="text-slate-300 leading-relaxed">
            تطبيق ذكي يقود المستخدم خطوة بخطوة خلال يومه، يبني جدوله تلقائياً بناءً على مهامه الثابتة والمرنة، يدمج أوقات الصلاة كمراسي زمنية، ويستخدم الذكاء الاصطناعي لترتيب الأولويات والتصرف نيابة عن المستخدم في مهام محددة.
          </p>
        </motion.div>

        {/* Problem */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="p-6 rounded-2xl bg-gradient-to-br from-orange-500/10 to-orange-500/5 border border-orange-500/20"
        >
          <h3 className="text-xl font-bold text-orange-300 mb-4 flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-orange-500/20 flex items-center justify-center text-sm">⚠️</span>
            المشكلة
          </h3>
          <ul className="space-y-3 text-slate-300">
            <li className="flex items-start gap-2">
              <span className="text-orange-400 mt-1">•</span>
              التطبيقات الحالية تعرض قوائم مهام باردة لا تقود المستخدم
            </li>
            <li className="flex items-start gap-2">
              <span className="text-orange-400 mt-1">•</span>
              المستخدم يضيع وقتاً في سؤال "شنو أسوي الحين؟"
            </li>
            <li className="flex items-start gap-2">
              <span className="text-orange-400 mt-1">•</span>
              لا يوجد تكامل بين الجدول الدراسي/العملي وأوقات الصلاة
            </li>
            <li className="flex items-start gap-2">
              <span className="text-orange-400 mt-1">•</span>
              لا يوجد تطبيق يفكر نيابة عن المستخدم ويرتب أولوياته
            </li>
          </ul>
        </motion.div>

        {/* Solution - Full Width */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="md:col-span-2 p-6 rounded-2xl bg-gradient-to-br from-blue-500/10 to-purple-500/5 border border-blue-500/20"
        >
          <h3 className="text-xl font-bold text-blue-300 mb-4 flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center text-sm">💡</span>
            الحل
          </h3>
          <p className="text-slate-300 leading-relaxed text-lg">
            محرك جدولة ذكي + وكيل ذكاء اصطناعي (AI Agent) يفهم الطلبات بالعربية، يرتب الأولويات، ويستدعي أدوات (Tools) لتنفيذ مهام فعلية.
          </p>
        </motion.div>
      </div>
    </section>
  );
}

function FeaturesSection() {
  return (
    <section className="py-20">
      <SectionTitle id="features" icon="⭐" title="الميزات الأساسية" subtitle="الميزات الجوهرية وميزات الذكاء الاصطناعي" />
      
      {/* Core Features */}
      <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
        <span className="w-6 h-6 rounded bg-emerald-500/30"></span>
        الميزات الجوهرية
      </h3>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
        {coreFeatures.map((feature, i) => (
          <motion.div
            key={feature.num}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="p-5 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:border-emerald-500/30 transition-all duration-300 group"
          >
            <div className="flex items-start gap-3">
              <span className="text-2xl group-hover:scale-110 transition-transform">{feature.icon}</span>
              <div>
                <h4 className="font-bold text-white mb-1">{feature.name}</h4>
                <p className="text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* AI Features */}
      <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
        <span className="w-6 h-6 rounded bg-blue-500/30"></span>
        ميزات الذكاء الاصطناعي
      </h3>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
        {aiFeatures.map((feature, i) => (
          <motion.div
            key={feature.num}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="p-5 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:border-blue-500/30 transition-all duration-300 group"
          >
            <div className="flex items-start gap-3">
              <span className="text-2xl group-hover:scale-110 transition-transform">{feature.icon}</span>
              <div>
                <h4 className="font-bold text-white mb-1">{feature.name}</h4>
                <p className="text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Integrations */}
      <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
        <span className="w-6 h-6 rounded bg-purple-500/30"></span>
        التكاملات الخارجية
      </h3>
      <div className="grid sm:grid-cols-2 gap-3">
        {integrations.map((item, i) => (
          <motion.div
            key={item.name}
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center gap-4 p-4 rounded-xl bg-slate-800/30 border border-slate-700/30"
          >
            <div className={`w-3 h-3 rounded-full ${item.status === 'full' ? 'bg-emerald-400' : 'bg-orange-400'}`}></div>
            <div className="flex-1">
              <span className="font-medium text-white">{item.name}</span>
              <p className="text-slate-500 text-xs mt-0.5">{item.note}</p>
            </div>
            <span className={`text-xs px-2 py-1 rounded-full ${item.status === 'full' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-orange-500/20 text-orange-300'}`}>
              {item.status === 'full' ? '✅ دعم كامل' : '⚠️ محدود'}
            </span>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function UXSection() {
  return (
    <section className="py-20">
      <SectionTitle id="ux" icon="🎨" title="تجربة المستخدم" subtitle="الشاشة الرئيسية وقواعد التصميم" />
      
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Phone Mockup */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="flex justify-center"
        >
          <div className="w-72 bg-slate-900 rounded-[2.5rem] p-3 border-4 border-slate-700 shadow-2xl shadow-black/50">
            <div className="bg-slate-800 rounded-[2rem] overflow-hidden">
              {/* Status Bar */}
              <div className="flex justify-between items-center px-6 py-2 text-xs text-slate-400">
                <span>4:12 ص</span>
                <div className="flex gap-1">
                  <span>📶</span>
                  <span>🔋</span>
                </div>
              </div>
              
              {/* Content */}
              <div className="px-5 py-6">
                <p className="text-slate-400 text-sm text-center mb-4">الآن: 4:12 ص</p>
                
                {/* Current Task */}
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 mb-4 text-center">
                  <span className="text-3xl mb-2 block">🕌</span>
                  <h4 className="text-emerald-300 font-bold text-lg">صلاة الفجر</h4>
                  <p className="text-emerald-400/70 text-sm mt-1">متبقي 18 دقيقة</p>
                  <div className="flex gap-2 mt-4 justify-center">
                    <button className="px-4 py-2 bg-emerald-500 text-white rounded-lg text-sm font-medium">تم ✓</button>
                    <button className="px-4 py-2 bg-slate-700 text-slate-300 rounded-lg text-sm">تأجيل 10د</button>
                  </div>
                </div>
                
                {/* Next Tasks */}
                <div className="border-t border-slate-700 pt-4">
                  <p className="text-slate-500 text-xs text-center mb-3">─── التالي ───</p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-3 p-2 rounded-lg bg-slate-700/30">
                      <span>🏃</span>
                      <span className="text-slate-300 text-sm flex-1">تمرين</span>
                      <span className="text-slate-500 text-xs">4:35 ص</span>
                    </div>
                    <div className="flex items-center gap-3 p-2 rounded-lg bg-slate-700/30">
                      <span>📚</span>
                      <span className="text-slate-300 text-sm flex-1">مذاكرة</span>
                      <span className="text-slate-500 text-xs">5:10 ص</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Design Rules */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="space-y-4"
        >
          <h3 className="text-xl font-bold text-white mb-4">قواعد التصميم</h3>
          
          <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
            <div className="flex items-start gap-3">
              <span className="text-xl">👁️</span>
              <div>
                <h4 className="font-medium text-white">لا تعرض اليوم كله</h4>
                <p className="text-slate-400 text-sm">خطوة واحدة في المرة</p>
              </div>
            </div>
          </div>
          
          <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
            <div className="flex items-start gap-3">
              <span className="text-xl">🤗</span>
              <div>
                <h4 className="font-medium text-white">عند التأخير</h4>
                <p className="text-slate-400 text-sm">أعد الحساب بلطف، لا تلُم المستخدم</p>
              </div>
            </div>
          </div>
          
          <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
            <div className="flex items-start gap-3">
              <span className="text-xl">🔊</span>
              <div>
                <h4 className="font-medium text-white">الأصوات</h4>
                <p className="text-slate-400 text-sm">أذان للصلاة، نغمة هادئة للمهام، تنبيه قوي للمواعيد الحرجة</p>
              </div>
            </div>
          </div>
          
          <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
            <div className="flex items-start gap-3">
              <span className="text-xl">🎨</span>
              <div>
                <h4 className="font-medium text-white">الألوان</h4>
                <div className="flex gap-2 mt-2">
                  <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs">🟢 أخضر للصلاة</span>
                  <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs">🔵 أزرق للمهام</span>
                  <span className="px-3 py-1 rounded-full bg-orange-500/20 text-orange-300 text-xs">🟠 برتقالي للتحذيرات</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Daily Schedule Example */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mt-12"
      >
        <h3 className="text-xl font-bold text-white mb-6">مثال عملي ليوم كامل</h3>
        <div className="overflow-x-auto">
          <div className="min-w-[600px] space-y-2">
            {dailySchedule.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className={`flex items-center gap-4 p-3 rounded-xl ${
                  item.type === 'prayer' ? 'bg-emerald-500/10 border border-emerald-500/20' :
                  item.type === 'fixed' ? 'bg-blue-500/10 border border-blue-500/20' :
                  item.type === 'flexible' ? 'bg-purple-500/10 border border-purple-500/20' :
                  item.type === 'transition' ? 'bg-slate-700/30 border border-slate-600/30' :
                  'bg-slate-800/30 border border-slate-700/30'
                }`}
              >
                <span className="text-slate-400 font-mono text-sm w-14">{item.time}</span>
                <span className="flex-1 text-white font-medium">{item.task}</span>
                {item.isAnchor && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">مرساة</span>
                )}
                <span className="text-slate-500 text-sm">{item.duration}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}

function ArchitectureSection() {
  return (
    <section className="py-20">
      <SectionTitle id="architecture" icon="🏗️" title="المعمارية التقنية" subtitle="المخطط العام والتقنيات المقترحة" />
      
      {/* Architecture Diagram */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mb-12 p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50"
      >
        <div className="space-y-4">
          {/* Mobile App */}
          <div className="p-4 rounded-xl bg-gradient-to-l from-blue-500/10 to-blue-500/5 border border-blue-500/20">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-xl">📱</span>
              <h4 className="font-bold text-blue-300">تطبيق الموبايل (Flutter)</h4>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="text-xs px-2 py-1 rounded bg-blue-500/10 text-blue-300">شاشة "الآن"</span>
              <span className="text-xs px-2 py-1 rounded bg-blue-500/10 text-blue-300">إدخال المهام</span>
              <span className="text-xs px-2 py-1 rounded bg-blue-500/10 text-blue-300">إدارة الصلاحيات</span>
            </div>
          </div>

          {/* Connection */}
          <div className="flex justify-center">
            <div className="w-0.5 h-8 bg-gradient-to-b from-blue-500/50 to-emerald-500/50"></div>
          </div>

          {/* Backend */}
          <div className="p-4 rounded-xl bg-gradient-to-l from-emerald-500/10 to-emerald-500/5 border border-emerald-500/20">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-xl">🖥️</span>
              <h4 className="font-bold text-emerald-300">Backend (Node.js / Python)</h4>
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/30">
                <p className="text-sm font-medium text-white mb-1">⏰ Scheduler Engine</p>
                <p className="text-xs text-slate-400">يبني الجدول اليومي • يعيد الحساب</p>
              </div>
              <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/30">
                <p className="text-sm font-medium text-white mb-1">🧠 AI Agent</p>
                <p className="text-xs text-slate-400">يفهم الطلبات • يستدعي Tools</p>
              </div>
              <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/30">
                <p className="text-sm font-medium text-white mb-1">🔗 Integrations</p>
                <p className="text-xs text-slate-400">Calendar • Telegram • SMS</p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Tech Stack */}
      <h3 className="text-xl font-bold text-white mb-6">التقنيات المقترحة</h3>
      <div className="grid sm:grid-cols-2 gap-3">
        {techStack.map((item, i) => (
          <motion.div
            key={item.component}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/30 border border-slate-700/30 hover:border-slate-600/50 transition-all"
          >
            <span className="text-xl">{item.icon}</span>
            <div>
              <p className="text-white text-sm font-medium">{item.component}</p>
              <p className="text-slate-400 text-xs">{item.tech}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function SchedulerSection() {
  return (
    <section className="py-20">
      <SectionTitle id="scheduler" icon="⚙️" title="محرك الجدولة والأولويات" subtitle="خطوات بناء اليوم وتحليل الأولويات" />
      
      {/* Steps */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mb-12"
      >
        <h3 className="text-xl font-bold text-white mb-6">خطوات بناء اليوم</h3>
        <div className="space-y-3">
          {[
            'ابدأ من وقت الاستيقاظ (أو الفجر)',
            'ضع الأحداث الثابتة أولاً (الجامعة، الدوام)',
            'ضع أوقات الصلاة كـ "مراسي" لا تتحرك',
            'املأ الفراغات بالمهام المرنة حسب الأولوية والمدة',
            'أضف أوقات الانتقال',
            'أضف هوامش أمان بين المهام',
          ].map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="flex items-center gap-4 p-4 rounded-xl bg-slate-800/30 border border-slate-700/30"
            >
              <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-300 font-bold text-sm shrink-0">
                {i + 1}
              </div>
              <p className="text-slate-300">{step}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Priority Signals */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mb-12"
      >
        <h3 className="text-xl font-bold text-white mb-6">كيف يحدد الذكاء الاصطناعي الأولوية</h3>
        <div className="space-y-3">
          {prioritySignals.map((signal, i) => (
            <motion.div
              key={signal.signal}
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-4 rounded-xl bg-slate-800/30 border border-slate-700/30"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-white font-medium">{signal.signal}</span>
                <span className="text-slate-400 text-sm">{signal.weight}</span>
              </div>
              <div className="h-2 rounded-full bg-slate-700 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${signal.percent}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 1, delay: i * 0.1 }}
                  className={`h-full rounded-full ${
                    signal.percent > 80 ? 'bg-red-500' :
                    signal.percent > 60 ? 'bg-orange-500' :
                    signal.percent > 50 ? 'bg-blue-500' :
                    'bg-purple-500'
                  }`}
                ></motion.div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* AI Example */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="p-6 rounded-2xl bg-gradient-to-br from-purple-500/10 to-blue-500/5 border border-purple-500/20"
      >
        <h3 className="text-xl font-bold text-purple-300 mb-4">💡 مثال: "أبي أقرأ كتاب 300 صفحة خلال شهر"</h3>
        
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/30">
            <p className="text-slate-400 text-sm mb-2">التحليل التلقائي:</p>
            <ul className="space-y-1 text-slate-300 text-sm">
              <li>• 300 صفحة ÷ 30 يوم = <span className="text-emerald-300">10 صفحات/يوم</span></li>
              <li>• القراءة تحتاج ~<span className="text-emerald-300">15 دقيقة</span></li>
              <li>• أفضل وقت: <span className="text-emerald-300">بعد الفجر أو قبل النوم</span> (هدوء)</li>
              <li>• النوع: <span className="text-blue-300">مرنة</span> → توضع في الفراغات</li>
              <li>• الأولوية: <span className="text-orange-300">متوسطة</span> لكن ثابتة يومياً</li>
            </ul>
          </div>
          
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
            <p className="text-emerald-300 text-sm font-medium mb-2">اقتراح الذكاء الاصطناعي:</p>
            <p className="text-slate-300 text-sm leading-relaxed">
              "أقترح 15 دقيقة قراءة بعد صلاة العشاء يومياً. تبدأ من ص 1 اليوم. لو فاتك يوم، أعوّضه تلقائياً. موافق؟"
            </p>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

function AIAgentSection() {
  return (
    <section className="py-20">
      <SectionTitle id="ai-agent" icon="🤖" title="الوكيل الذكي (AI Agent)" subtitle="فهم الطلبات واستدعاء الأدوات" />
      
      {/* Principle */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="p-6 rounded-2xl bg-gradient-to-br from-blue-500/10 to-blue-500/5 border border-blue-500/20 mb-12"
      >
        <h3 className="text-xl font-bold text-blue-300 mb-3">المبدأ</h3>
        <p className="text-slate-300 leading-relaxed">
          بدل ما المستخدم يتعامل مع واجهة، يتكلم مع الذكاء الاصطناعي بلغته الطبيعية، والـ AI يستدعي الأدوات المناسبة.
        </p>
      </motion.div>

      {/* Tools */}
      <h3 className="text-xl font-bold text-white mb-6">الأدوات المتاحة للـ AI</h3>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
        {aiTools.map((tool, i) => (
          <motion.div
            key={tool.name}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:border-blue-500/30 transition-all"
          >
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">{tool.icon}</span>
              <code className="text-blue-300 text-sm font-mono bg-blue-500/10 px-2 py-0.5 rounded">{tool.name}</code>
            </div>
            <p className="text-slate-400 text-sm">{tool.desc}</p>
          </motion.div>
        ))}
      </div>

      {/* Example */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50"
      >
        <h3 className="text-xl font-bold text-white mb-6">مثال عملي</h3>
        
        {/* User Request */}
        <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 mb-4">
          <p className="text-blue-300 text-sm font-medium mb-1">طلب المستخدم:</p>
          <p className="text-white">"أبي أرسل لأبوي جمعة مباركة كل جمعة الصبح"</p>
        </div>

        {/* AI Thinking */}
        <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 mb-4">
          <p className="text-purple-300 text-sm font-medium mb-2">تفكير الـ AI:</p>
          <ol className="space-y-1 text-slate-300 text-sm list-decimal list-inside">
            <li>طلب متكرر → <code className="text-purple-300">schedule_message</code> مع recurrence</li>
            <li>اليوم: <span className="text-emerald-300">الجمعة</span></li>
            <li>الوقت: <span className="text-emerald-300">7:00</span></li>
            <li>المستلم: <span className="text-emerald-300">"أبوي"</span> → جهة اتصال محفوظة</li>
            <li>القناة: <span className="text-emerald-300">Telegram</span> (مفعّلة) → وإلا SMS</li>
          </ol>
        </div>

        {/* Execution */}
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
          <p className="text-emerald-300 text-sm font-medium mb-2">التنفيذ:</p>
          <pre className="text-slate-300 text-sm overflow-x-auto font-mono" dir="ltr">
{`schedule_message(
    recipient="أبوي",
    message_template="جمعة مباركة يا أبوي 🤍",
    recurring="every_friday",
    time="07:00",
    channel="telegram"
)`}
          </pre>
        </div>
      </motion.div>
    </section>
  );
}

function PermissionsSection() {
  return (
    <section className="py-20">
      <SectionTitle id="permissions" icon="🔒" title="نموذج الصلاحيات والأمان" subtitle="صلاحيات محددة لا مفتوحة" />
      
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Permissions List */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50"
        >
          <h3 className="text-lg font-bold text-white mb-4">صلاحيات يفعّلها المستخدم بنفسه:</h3>
          <div className="space-y-3">
            {[
              'قراءة التقويم',
              'إرسال رسائل SMS',
              'إرسال رسائل Telegram',
              'الاتصال (Twilio)',
              'قراءة جهات الاتصال',
              'الموقع (للصلاة)',
            ].map((perm, i) => (
              <label key={i} className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/50 border border-slate-700/30 cursor-pointer hover:border-slate-600/50 transition-all">
                <div className="w-5 h-5 rounded border-2 border-slate-600 flex items-center justify-center">
                  <div className="w-3 h-3 rounded-sm bg-emerald-500"></div>
                </div>
                <span className="text-slate-300">{perm}</span>
              </label>
            ))}
          </div>
        </motion.div>

        {/* Security Rules */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="space-y-4"
        >
          <div className="p-5 rounded-xl bg-slate-800/50 border border-slate-700/50">
            <div className="flex items-start gap-3">
              <span className="text-xl">📋</span>
              <div>
                <h4 className="font-medium text-white">سجل (Log)</h4>
                <p className="text-slate-400 text-sm">ماذا فعل الـ AI ومتى</p>
              </div>
            </div>
          </div>
          
          <div className="p-5 rounded-xl bg-slate-800/50 border border-slate-700/50">
            <div className="flex items-start gap-3">
              <span className="text-xl">✅</span>
              <div>
                <h4 className="font-medium text-white">تأكيد</h4>
                <p className="text-slate-400 text-sm">للإجراءات الحساسة، اسأل قبل التنفيذ</p>
              </div>
            </div>
          </div>
          
          <div className="p-5 rounded-xl bg-slate-800/50 border border-slate-700/50">
            <div className="flex items-start gap-3">
              <span className="text-xl">🛑</span>
              <div>
                <h4 className="font-medium text-white">إلغاء</h4>
                <p className="text-slate-400 text-sm">زر "أوقفي الوكيل" فوراً</p>
              </div>
            </div>
          </div>
          
          {/* Golden Rule */}
          <div className="p-5 rounded-xl bg-gradient-to-br from-amber-500/10 to-amber-500/5 border border-amber-500/30">
            <div className="flex items-start gap-3">
              <span className="text-2xl">🏆</span>
              <div>
                <h4 className="font-bold text-amber-300 mb-2">القاعدة الذهبية</h4>
                <p className="text-slate-300 text-sm leading-relaxed">
                  الـ AI لا يرسل رسالة لأي شخص دون: موافقتك المسبقة على القالب، تحديد الوقت. أول مرة يسألك، بعدها يشتغل تلقائياً.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function LimitationsSection() {
  return (
    <section className="py-20">
      <SectionTitle id="limitations" icon="⚡" title="حدود واقعية (بصراحة)" subtitle="ما هو ممكن وما هو محدود" />
      
      <div className="space-y-3">
        {limitations.map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className={`flex items-center gap-4 p-4 rounded-xl border ${
              item.possible === true ? 'bg-emerald-500/5 border-emerald-500/20' :
              item.possible === 'limited' ? 'bg-orange-500/5 border-orange-500/20' :
              'bg-red-500/5 border-red-500/20'
            }`}
          >
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0 ${
              item.possible === true ? 'bg-emerald-500/20' :
              item.possible === 'limited' ? 'bg-orange-500/20' :
              'bg-red-500/20'
            }`}>
              {item.possible === true ? '✅' : item.possible === 'limited' ? '⚠️' : '❌'}
            </div>
            <div className="flex-1">
              <p className="text-white font-medium">{item.want}</p>
              <p className="text-slate-400 text-sm">{item.note}</p>
            </div>
            <span className={`text-xs px-3 py-1 rounded-full shrink-0 ${
              item.possible === true ? 'bg-emerald-500/20 text-emerald-300' :
              item.possible === 'limited' ? 'bg-orange-500/20 text-orange-300' :
              'bg-red-500/20 text-red-300'
            }`}>
              {item.possible === true ? 'نعم' : item.possible === 'limited' ? 'محدود' : 'لا'}
            </span>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function RoadmapSection() {
  return (
    <section className="py-20">
      <SectionTitle id="roadmap" icon="🗺️" title="خارطة الطريق" subtitle="المراحل والجدول الزمني" />
      
      {/* Phases */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-12">
        {roadmap.map((phase, i) => (
          <motion.div
            key={phase.phase}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700/50 hover:border-slate-600/50 transition-all relative overflow-hidden"
          >
            <div className={`absolute top-0 left-0 right-0 h-1 ${
              phase.color === 'emerald' ? 'bg-emerald-500' :
              phase.color === 'blue' ? 'bg-blue-500' :
              phase.color === 'purple' ? 'bg-purple-500' :
              phase.color === 'orange' ? 'bg-orange-500' :
              'bg-pink-500'
            }`}></div>
            
            <div className="flex items-center gap-2 mb-3">
              <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                phase.color === 'emerald' ? 'bg-emerald-500/20 text-emerald-300' :
                phase.color === 'blue' ? 'bg-blue-500/20 text-blue-300' :
                phase.color === 'purple' ? 'bg-purple-500/20 text-purple-300' :
                phase.color === 'orange' ? 'bg-orange-500/20 text-orange-300' :
                'bg-pink-500/20 text-pink-300'
              }`}>
                {phase.phase}
              </span>
              <span className="text-slate-500 text-xs">{phase.duration}</span>
            </div>
            
            <h4 className="font-bold text-white mb-3">{phase.title}</h4>
            <ul className="space-y-1">
              {phase.tasks.map((task, j) => (
                <li key={j} className="text-slate-400 text-xs flex items-center gap-1">
                  <span className="w-1 h-1 rounded-full bg-slate-500"></span>
                  {task}
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>

      {/* MVP Detail */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="p-6 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 border border-emerald-500/20"
      >
        <h3 className="text-xl font-bold text-emerald-300 mb-6 flex items-center gap-2">
          <span>🚀</span>
          تفصيل المرحلة الأولى (MVP)
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {mvpWeeks.map((week, i) => (
            <motion.div
              key={week.week}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/30"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-300 text-xs font-bold">
                  {week.week}
                </span>
                <span className="text-slate-500 text-xs">الأسبوع {week.week}</span>
              </div>
              <p className="text-slate-300 text-sm">{week.task}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}

export default App;
