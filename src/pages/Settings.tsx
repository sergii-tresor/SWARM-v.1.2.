import React from 'react';
import { 
  Key, Bot, Linkedin, Shield, Save, CheckCircle2, Sliders, Zap,
  RefreshCw, Bell, Database, Mail, Send, Download, Facebook,
  X as XIcon, AtSign, User, Lock, Search, Plus
} from 'lucide-react';

const cn = (...args: (string | boolean | undefined)[]) => args.filter(Boolean).join(' ');


const TOPICS = ['Разработка сайта', 'Веб-дизайн', 'Фикс/поддержка сайта', 'SEO оптимизация', 'Контекстна реклама'];
const DEFAULT_MINUS_WORDS = ['бесплатно','даром','сам','самому','своими руками','курс','обучение','туториал','урок','учусь','студент','дипломная','пет-проект','практика','вакансия','ищу работу','стажировка','джун','junior','как сделать','как установить','как настроить'];

// ── Section card ─────────────────────────────────────────────────────────────────
const Section = ({ icon: Icon, title, children }: { icon: any; title: string; children: React.ReactNode }) => (
  <div className="bg-[#1E293B] border border-slate-700/50 rounded-2xl overflow-hidden shadow-sm">
    <div className="px-6 py-4 border-b border-slate-700/50 flex items-center gap-3">
      <Icon className="w-5 h-5 text-indigo-400" />
      <h3 className="text-base font-bold text-slate-100">{title}</h3>
    </div>
    <div className="p-6">{children}</div>
  </div>
);

// ── Toggle ──────────────────────────────────────────────────────────────────────
const Toggle = ({ on, onToggle, disabled }: { on: boolean; onToggle: () => void; disabled?: boolean }) => (
  <button
    type="button"
    onClick={disabled ? undefined : onToggle}
    disabled={disabled}
    className={cn('w-11 h-6 rounded-full relative transition-colors flex-shrink-0', on ? 'bg-indigo-500' : 'bg-slate-700', disabled && 'opacity-50 cursor-not-allowed')}
  >
    <div className={cn('absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all', on ? 'right-1' : 'left-1')} />
  </button>
);

// ── Input ───────────────────────────────────────────────────────────────────────
const FieldInput = ({ icon: Icon, placeholder, type = 'text', value, onChange }: any) => (
  <div className="relative">
    <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="w-full bg-[#0F172A] border border-slate-700 hover:border-slate-600 focus:border-indigo-500 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all"
    />
  </div>
);



export default function Settings() {
  const [isSaving, setIsSaving]         = React.useState(false);
  const [savedOk, setSavedOk]           = React.useState(false);

  // API
  const [claudeKey, setClaudeKey]         = React.useState(import.meta.env.VITE_ANTHROPIC_KEY ?? '');
  const [telegramToken, setTelegramToken]  = React.useState('YOUR_TELEGRAM_TOKEN_HERE');
  // Platform creds
  const [metaLogin, setMetaLogin]       = React.useState('');
  const [metaPass, setMetaPass]         = React.useState('');
  const [xLogin, setXLogin]             = React.useState('');
  const [xPass, setXPass]               = React.useState('');
  const [liLogin, setLiLogin]           = React.useState('');
  const [liPass, setLiPass]             = React.useState('');
  // Topics
  const [selectedTopics, setSelectedTopics] = React.useState<string[]>(['Разработка сайта']);
  // Languages
  const [primaryLang, setPrimaryLang]   = React.useState<'ru'|'uk'>('ru');
  // Minus words
  const [minusWords, setMinusWords]     = React.useState<string[]>(DEFAULT_MINUS_WORDS);
  const [minusInput, setMinusInput]     = React.useState('');
  // Parsing
  const [oneTheme, setOneTheme]         = React.useState(true);
  const [keyRotation, setKeyRotation]   = React.useState(true);
  const [sessionInterval, setSessionInterval] = React.useState(30);
  // Platforms
  const [activePlatforms, setActivePlatforms] = React.useState(['LinkedIn']);
  // Notifications
  const [emailAlerts, setEmailAlerts]   = React.useState(true);
  const [telegramAlerts, setTelegramAlerts] = React.useState(true);
  const [dailyDigest, setDailyDigest]   = React.useState(false);
  const [digestEmail, setDigestEmail]   = React.useState('admin@swarm-ai.com');
  // Data
  const [dataRetention, setDataRetention] = React.useState('90');
  // Scoring
  const [minScore, setMinScore]         = React.useState(7);
  const [autoScore, setAutoScore]       = React.useState(true);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => { setIsSaving(false); setSavedOk(true); setTimeout(() => setSavedOk(false), 2000); }, 1500);
  };

  const toggleTopic = (t: string) =>
    setSelectedTopics(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]);

  const togglePlatform = (p: string) =>
    setActivePlatforms(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]);

  const addMinusWord = () => {
    const w = minusInput.trim();
    if (w && !minusWords.includes(w)) setMinusWords(prev => [...prev, w]);
    setMinusInput('');
  };

  const platformConfig = [
    { id: 'LinkedIn', icon: Linkedin, color: 'text-indigo-400', activeStyle: 'bg-indigo-500/10 border-indigo-500/40 text-slate-100' },
    { id: 'Threads',  icon: AtSign,   color: 'text-purple-400', activeStyle: 'bg-purple-500/10 border-purple-500/40 text-slate-100' },
    { id: 'Facebook', icon: Facebook, color: 'text-blue-400',   activeStyle: 'bg-blue-500/10 border-blue-500/40 text-slate-100'   },
    { id: 'X',        icon: XIcon,    color: 'text-slate-200',  activeStyle: 'bg-slate-200/10 border-slate-200/40 text-slate-100'  },
  ];

  // Section is defined outside this component (above) to prevent remount on state change

  return (
    <div className="animate-in fade-in duration-500 max-w-4xl pb-12">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">System Settings</h2>
          <p className="text-slate-400 mt-1">Configure your AI engine and platform integrations.</p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          className="flex items-center gap-2 px-5 py-2.5 bg-indigo-500 hover:bg-indigo-600 active:scale-95 text-white rounded-xl font-bold shadow-[0_0_20px_rgba(99,102,241,0.4)] transition-all"
        >
          {savedOk ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          {savedOk ? 'Saved!' : 'Save Changes'}
        </button>
      </div>

      <div className="space-y-5">
        {/* API Keys */}
        <Section icon={Key} title="API Connections">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[{ label: 'Claude API Key', icon: Shield, val: claudeKey, set: setClaudeKey }, { label: 'Telegram Bot Token', icon: Bot, val: telegramToken, set: setTelegramToken }].map(f => (
              <div key={f.label} className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 flex items-center gap-1.5"><f.icon className="w-3.5 h-3.5" />{f.label}</label>
                <div className="relative">
                  <input type="text" value={f.val} onChange={e => f.set(e.target.value)}
                    className="w-full bg-[#0F172A] border border-slate-700 rounded-xl py-3 px-4 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">Connected</span>
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* Platform Credentials */}
        <Section icon={Shield} title="Platform Credentials (Browser Agent)">
          <p className="text-xs text-slate-500 mb-5">Used by browser automation agent. Stored encrypted. Not sent to third parties.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="text-sm font-bold text-slate-300 flex items-center gap-2"><AtSign className="w-4 h-4 text-purple-400" />Threads / Instagram / Facebook</label>
              <FieldInput icon={User} placeholder="Login / Email" value={metaLogin} onChange={(e:any) => setMetaLogin(e.target.value)} />
              <FieldInput icon={Lock} placeholder="Password" type="text" value={metaPass} onChange={(e:any) => setMetaPass(e.target.value)} />
            </div>
            <div className="space-y-3">
              <label className="text-sm font-bold text-slate-300 flex items-center gap-2"><XIcon className="w-4 h-4" />X (Twitter)</label>
              <FieldInput icon={User} placeholder="Login / Username" value={xLogin} onChange={(e:any) => setXLogin(e.target.value)} />
              <FieldInput icon={Lock} placeholder="Password" type="text" value={xPass} onChange={(e:any) => setXPass(e.target.value)} />
            </div>
            <div className="space-y-3">
              <label className="text-sm font-bold text-slate-300 flex items-center gap-2"><Linkedin className="w-4 h-4 text-indigo-400" />LinkedIn</label>
              <FieldInput icon={User} placeholder="Login / Email" value={liLogin} onChange={(e:any) => setLiLogin(e.target.value)} />
              <FieldInput icon={Lock} placeholder="Password" type="text" value={liPass} onChange={(e:any) => setLiPass(e.target.value)} />
            </div>
          </div>
        </Section>

        {/* Search Configuration */}
        <Section icon={Search} title="Search Configuration">
          <div className="space-y-7">
            {/* Topics */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Select Topics</span>
                <button className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
                  <Plus className="w-3 h-3" /> Custom Theme
                </button>
              </div>
              <div className="space-y-2">
                {TOPICS.map(t => {
                  const active = selectedTopics.includes(t);
                  return (
                    <button key={t} onClick={() => toggleTopic(t)} className={cn('w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm font-medium transition-all', active ? 'bg-indigo-500/10 border-indigo-500/30 text-slate-200' : 'border-slate-700 text-slate-400 hover:border-slate-600')}>
                      <div className="flex items-center gap-3">
                        <div className={cn('w-4 h-4 rounded border flex items-center justify-center text-[10px]', active ? 'bg-indigo-500 border-indigo-500 text-white' : 'border-slate-600')}>
                          {active && '✓'}
                        </div>
                        {t}
                      </div>
                      <span className="text-slate-600">▾</span>
                    </button>
                  );
                })}
              </div>
            </div>
            {/* Languages */}
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-3">Languages</span>
              <div className="grid grid-cols-2 gap-3">
                {[{ lang: 'ru', flag: '🇷🇺', label: 'Русский (Primary)' }, { lang: 'uk', flag: '🇺🇦', label: 'Українська (Secondary)' }].map(l => (
                  <button key={l.lang} onClick={() => setPrimaryLang(l.lang as any)}
                    className={cn('flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all', primaryLang === l.lang ? 'bg-indigo-500/10 border-indigo-500/30 text-slate-200' : 'border-slate-700 text-slate-500 hover:border-slate-600')}>
                    <span>{l.flag}</span> {l.label}
                  </button>
                ))}
              </div>
            </div>
            {/* Minus words */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Global Minus Words</span>
                <button onClick={() => setMinusWords(DEFAULT_MINUS_WORDS)} className="text-[10px] font-bold text-slate-500 hover:text-slate-300 flex items-center gap-1">↺ Reset to defaults</button>
              </div>
              <div className="flex flex-wrap gap-2 mb-3">
                {minusWords.map(w => (
                  <span key={w} className="flex items-center gap-1 px-2.5 py-1 bg-slate-800 border border-slate-700 rounded-full text-xs font-medium text-slate-300">
                    {w}
                    <button onClick={() => setMinusWords(prev => prev.filter(x => x !== w))} className="text-slate-500 hover:text-rose-400 ml-0.5">✕</button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input value={minusInput} onChange={e => setMinusInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addMinusWord()}
                  placeholder="Add minus word..."
                  className="flex-1 bg-[#0F172A] border border-slate-700 rounded-xl py-2 px-3 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/50"
                />
                <button onClick={addMinusWord} className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-slate-400 hover:text-slate-200"><Plus className="w-4 h-4" /></button>
              </div>
              <p className="text-xs text-slate-600 mt-2 italic">Global minus words are applied to all selected topics automatically.</p>
            </div>
            {/* Region */}
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2">Region (Locked)</span>
              <div className="flex items-center justify-between px-4 py-3 bg-[#0F172A]/50 border border-slate-700 rounded-xl text-slate-400">
                <span className="text-sm font-medium">🇺🇦 Україна</span>
                <Lock className="w-3.5 h-3.5 text-slate-600" />
              </div>
            </div>
            {/* Parsing Strategy */}
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-3">Parsing Strategy</span>
              <div className="grid grid-cols-2 gap-3 mb-3">
                {[{ label: 'One theme per session', val: oneTheme, set: setOneTheme }, { label: 'Random key rotation', val: keyRotation, set: setKeyRotation }].map(opt => (
                  <div key={opt.label} className="flex items-center justify-between px-4 py-3 bg-[#0F172A] border border-slate-700 rounded-xl">
                    <span className="text-sm text-slate-300 font-medium">{opt.label}</span>
                    <Toggle on={opt.val} onToggle={() => opt.set(!opt.val)} />
                  </div>
                ))}
              </div>
              <div className="bg-[#0F172A] border border-slate-700 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-slate-300 font-medium">Session interval</span>
                  <span className="text-xs font-bold text-indigo-400">30m – 120m</span>
                </div>
                <input type="range" min="15" max="480" step="15" value={sessionInterval} onChange={e => setSessionInterval(+e.target.value)}
                  className="w-full accent-indigo-500" />
                <div className="flex justify-between text-[10px] text-slate-600 mt-1">
                  <span>15m</span><span>6h</span><span>12h</span><span>24h</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-2">The parser will wait a random amount of time between 30 and 120 minutes between sessions to avoid detection.</p>
              </div>
            </div>
          </div>
        </Section>

        {/* Target Platforms */}
        <Section icon={RefreshCw} title="Target Platforms">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {platformConfig.map(p => {
              const isActive = activePlatforms.includes(p.id);
              return (
                <button key={p.id} onClick={() => togglePlatform(p.id)}
                  className={cn('flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-bold transition-all', isActive ? p.activeStyle : 'bg-[#0F172A]/50 border-slate-700 text-slate-500 hover:border-slate-600')}>
                  <p.icon className={cn('w-4 h-4', isActive ? p.color : 'text-slate-500')} />
                  {p.id}
                </button>
              );
            })}
          </div>
        </Section>

        {/* Notifications */}
        <Section icon={Bell} title="Notifications">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-3">
              {[{icon: Mail, label: 'Email alerts', val: emailAlerts, set: setEmailAlerts}, {icon: Send, label: 'Telegram alerts', val: telegramAlerts, set: setTelegramAlerts}].map(n => (
                <div key={n.label} className="flex items-center justify-between px-4 py-3 bg-[#0F172A] border border-slate-700 rounded-xl">
                  <div className="flex items-center gap-2"><n.icon className="w-4 h-4 text-slate-400" /><span className="text-sm text-slate-300">{n.label}</span></div>
                  <Toggle on={n.val} onToggle={() => n.set(!n.val)} />
                </div>
              ))}
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between px-4 py-3 bg-[#0F172A] border border-slate-700 rounded-xl">
                <div className="flex items-center gap-2"><RefreshCw className="w-4 h-4 text-slate-400" /><span className="text-sm text-slate-300">Daily digest</span></div>
                <Toggle on={dailyDigest} onToggle={() => setDailyDigest(!dailyDigest)} />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Digest Email Address</label>
                <input type="email" value={digestEmail} onChange={e => setDigestEmail(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700 rounded-xl py-2.5 px-4 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/50"
                />
              </div>
            </div>
          </div>
        </Section>

        {/* Data Management */}
        <Section icon={Database} title="Data Management">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="text-sm font-bold text-slate-400">Data Retention Period</label>
              <select value={dataRetention} onChange={e => setDataRetention(e.target.value)}
                className="w-full bg-[#0F172A] border border-slate-700 rounded-xl py-3 px-4 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/50">
                <option value="30">30 Days</option>
                <option value="90">90 Days</option>
                <option value="365">365 Days</option>
              </select>
              <p className="text-xs text-slate-500 flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />Old leads will be automatically archived.</p>
            </div>
            <div className="flex flex-col justify-center gap-3">
              {[{label: 'Export CSV', icon: Download}, {label: 'Backup Now', icon: RefreshCw}].map(b => (
                <button key={b.label} className="flex items-center justify-center gap-2 bg-[#0F172A] border border-slate-700 hover:border-slate-500 text-slate-300 py-3 rounded-xl font-bold transition-all">
                  <b.icon className="w-4 h-4" />{b.label}
                </button>
              ))}
            </div>
          </div>
        </Section>

        {/* Scoring Criteria */}
        <Section icon={Sliders} title="Scoring Criteria">
          <div className="space-y-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-slate-300">Minimum Qualification Score</label>
                <span className="text-sm font-bold text-indigo-400">{minScore} / 10</span>
              </div>
              <input type="range" min={1} max={10} step={0.5} value={minScore} onChange={e => setMinScore(+e.target.value)}
                className="w-full accent-indigo-500" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-400 flex items-center gap-2"><Zap className="w-4 h-4" />Automation Rules</label>
              <div className="space-y-2">
                <div className="flex items-center justify-between px-4 py-3 bg-[#0F172A] border border-slate-700 rounded-xl">
                  <span className="text-sm text-slate-300">Auto-score new leads</span>
                  <Toggle on={autoScore} onToggle={() => setAutoScore(!autoScore)} />
                </div>
                <div className="flex items-center justify-between px-4 py-3 bg-[#0F172A] border border-slate-700 rounded-xl opacity-60">
                  <div>
                    <p className="text-sm text-slate-300">Auto-generate weekly posts</p>
                    <p className="text-[10px] text-indigo-400 font-bold mt-0.5">Coming soon</p>
                  </div>
                  <Toggle on={false} onToggle={() => {}} disabled />
                </div>
              </div>
            </div>
          </div>
        </Section>
      </div>
    </div>
  );
}
