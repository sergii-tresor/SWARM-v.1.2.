import React from 'react';
import { useSettingsStore } from '../store/appStore';
import { 
  Key, 
  Bot, 
  Linkedin, 
  Shield, 
  Save, 
  CheckCircle2, 
  Sliders,
  Zap,
  RefreshCw,
  Bell,
  Database,
  Mail,
  Send,
  Download,
  Facebook,
  X as XIcon,
  AtSign,
  User,
  Lock,
  Search,
  LucideIcon
} from 'lucide-react';
import { cn } from '../lib/utils';
import { Platform } from '../types';
import { TopicSelector } from '../components/settings/TopicSelector';
import { CustomThemeModal } from '../components/settings/CustomThemeModal';
import { MinusWordsInput } from '../components/settings/MinusWordsInput';
import { LanguageToggle } from '../components/settings/LanguageToggle';
import { ParsingStrategy } from '../components/settings/ParsingStrategy';

export default function Settings() {
  const settings = useSettingsStore();
  const [isSaving, setIsSaving] = React.useState(false);
  const [isCustomThemeModalOpen, setIsCustomThemeModalOpen] = React.useState(false);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => setIsSaving(false), 1500);
  };

  const platformConfig: { id: Platform; icon: LucideIcon; color: string; activeColor: string }[] = [
    { id: 'LinkedIn', icon: Linkedin, color: 'text-indigo-400', activeColor: 'bg-indigo-500/10 border-indigo-500/50' },
    { id: 'Threads', icon: AtSign, color: 'text-purple-400', activeColor: 'bg-purple-500/10 border-purple-500/50' },
    { id: 'Facebook', icon: Facebook, color: 'text-blue-500', activeColor: 'bg-blue-500/10 border-blue-500/50' },
    { id: 'X', icon: XIcon, color: 'text-slate-200', activeColor: 'bg-slate-200/10 border-slate-200/50' }
  ];

  return (
    <div className="animate-in fade-in duration-500 max-w-4xl pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-50 tracking-tight">System Settings</h2>
          <p className="text-sm sm:text-base text-slate-400">Configure your AI engine and platform integrations.</p>
        </div>
        <button 
          onClick={handleSave}
          className="flex items-center justify-center gap-2 bg-indigo-500 hover:bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-indigo-500/20 transition-all active:scale-95 min-h-[48px]"
        >
          {isSaving ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          {isSaving ? 'Saved!' : 'Save Changes'}
        </button>
      </div>

      <div className="space-y-6">
        {/* API Keys */}
        <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-slate-700 flex items-center gap-3">
            <Key className="w-5 h-5 text-indigo-400" />
            <h3 className="text-lg font-bold text-slate-100">API Connections</h3>
          </div>
          <div className="p-4 sm:p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-400 flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  Claude API Key
                </label>
                <div className="relative">
                  <input 
                    type="password" 
                    value={settings.claudeKey}
                    onChange={(e) => settings.setClaudeKey(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl py-3 px-4 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 min-h-[48px]"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                    <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded">Connected</span>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-400 flex items-center gap-2">
                  <Bot className="w-4 h-4" />
                  Telegram Bot Token
                </label>
                <div className="relative">
                  <input 
                    type="password" 
                    value={settings.telegramToken}
                    onChange={(e) => settings.setTelegramToken(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl py-3 px-4 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 min-h-[48px]"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded">Connected</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Platform Credentials */}
        <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-slate-700 flex items-center gap-3">
            <Shield className="w-5 h-5 text-indigo-400" />
            <h3 className="text-lg font-bold text-slate-100">Platform Credentials (Browser Agent)</h3>
          </div>
          <div className="p-4 sm:p-6 space-y-6">
            <p className="text-xs text-slate-500 -mt-2">Used by browser automation agent. Stored encrypted. Not sent to third parties.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Meta */}
              <div className="space-y-4">
                <label className="text-sm font-bold text-slate-300 flex items-center gap-2">
                  <AtSign className="w-4 h-4 text-purple-400" />
                  Threads / Instagram / Facebook
                </label>
                <div className="space-y-3">
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input 
                      type="text" 
                      placeholder="Login / Email"
                      value={settings.metaLogin}
                      onChange={(e) => settings.setMetaLogin(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    />
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input 
                      type="password" 
                      placeholder="Password"
                      value={settings.metaPass}
                      onChange={(e) => settings.setMetaPass(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    />
                  </div>
                </div>
              </div>

              {/* X */}
              <div className="space-y-4">
                <label className="text-sm font-bold text-slate-300 flex items-center gap-2">
                  <XIcon className="w-4 h-4 text-slate-200" />
                  X (Twitter)
                </label>
                <div className="space-y-3">
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input 
                      type="text" 
                      placeholder="Login / Username"
                      value={settings.xLogin}
                      onChange={(e) => settings.setXLogin(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    />
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input 
                      type="password" 
                      placeholder="Password"
                      value={settings.xPass}
                      onChange={(e) => settings.setXPass(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    />
                  </div>
                </div>
              </div>

              {/* LinkedIn */}
              <div className="space-y-4">
                <label className="text-sm font-bold text-slate-300 flex items-center gap-2">
                  <Linkedin className="w-4 h-4 text-indigo-400" />
                  LinkedIn
                </label>
                <div className="space-y-3">
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input 
                      type="text" 
                      placeholder="Login / Email"
                      value={settings.liLogin}
                      onChange={(e) => settings.setLiLogin(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    />
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input 
                      type="password" 
                      placeholder="Password"
                      value={settings.liPass}
                      onChange={(e) => settings.setLiPass(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Search Configuration */}
        <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-slate-700 flex items-center gap-3">
            <Search className="w-5 h-5 text-indigo-400" />
            <h3 className="text-lg font-bold text-slate-100">Search Configuration</h3>
          </div>
          <div className="p-4 sm:p-6 space-y-8">
            <TopicSelector onAddCustom={() => setIsCustomThemeModalOpen(true)} />
            <LanguageToggle />
            <MinusWordsInput />
            
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Region (Locked)</h3>
              <div className="flex items-center gap-3 px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-slate-400">
                <span className="text-sm font-medium">🇺🇦 Україна</span>
                <Lock className="w-3.5 h-3.5 ml-auto text-slate-600" />
              </div>
            </div>

            <ParsingStrategy />
          </div>
        </div>

        {/* Target Platforms */}
        <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-slate-700 flex items-center gap-3">
            <RefreshCw className="w-5 h-5 text-indigo-400" />
            <h3 className="text-lg font-bold text-slate-100">Target Platforms</h3>
          </div>
          <div className="p-4 sm:p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {platformConfig.map((platform) => {
                const isActive = settings.platforms.includes(platform.id);
                return (
                  <button
                    key={platform.id}
                    onClick={() => {
                      const newPlatforms = isActive
                        ? settings.platforms.filter(p => p !== platform.id)
                        : [...settings.platforms, platform.id];
                      settings.setPlatforms(newPlatforms);
                    }}
                    className={cn(
                      "flex items-center gap-3 p-4 rounded-xl border transition-all min-h-[56px]",
                      isActive
                        ? platform.activeColor + " text-slate-100"
                        : "bg-slate-900/50 border-slate-700 text-slate-500 hover:border-slate-600"
                    )}
                  >
                    <platform.icon className={cn("w-4 h-4", isActive ? platform.color : "text-slate-500")} />
                    <span className="text-sm font-bold">{platform.id}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-slate-700 flex items-center gap-3">
            <Bell className="w-5 h-5 text-indigo-400" />
            <h3 className="text-lg font-bold text-slate-100">Notifications</h3>
          </div>
          <div className="p-4 sm:p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-900/50 rounded-xl border border-slate-700 min-h-[56px]">
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-slate-400" />
                    <span className="text-xs font-medium text-slate-300">Email alerts</span>
                  </div>
                  <button 
                    onClick={() => settings.setEmailAlerts(!settings.emailAlerts)}
                    className={cn(
                      "w-10 h-5 rounded-full relative transition-colors",
                      settings.emailAlerts ? "bg-indigo-500" : "bg-slate-700"
                    )}
                  >
                    <div className={cn(
                      "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                      settings.emailAlerts ? "right-1" : "left-1"
                    )} />
                  </button>
                </div>
                <div className="flex items-center justify-between p-4 bg-slate-900/50 rounded-xl border border-slate-700 min-h-[56px]">
                  <div className="flex items-center gap-3">
                    <Send className="w-4 h-4 text-slate-400" />
                    <span className="text-xs font-medium text-slate-300">Telegram alerts</span>
                  </div>
                  <button 
                    onClick={() => settings.setTelegramAlerts(!settings.telegramAlerts)}
                    className={cn(
                      "w-10 h-5 rounded-full relative transition-colors",
                      settings.telegramAlerts ? "bg-indigo-500" : "bg-slate-700"
                    )}
                  >
                    <div className={cn(
                      "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                      settings.telegramAlerts ? "right-1" : "left-1"
                    )} />
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-900/50 rounded-xl border border-slate-700 min-h-[56px]">
                  <div className="flex items-center gap-3">
                    <RefreshCw className="w-4 h-4 text-slate-400" />
                    <span className="text-xs font-medium text-slate-300">Daily digest</span>
                  </div>
                  <button 
                    onClick={() => settings.setDailyDigest(!settings.dailyDigest)}
                    className={cn(
                      "w-10 h-5 rounded-full relative transition-colors",
                      settings.dailyDigest ? "bg-indigo-500" : "bg-slate-700"
                    )}
                  >
                    <div className={cn(
                      "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                      settings.dailyDigest ? "right-1" : "left-1"
                    )} />
                  </button>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-1">Digest Email Address</label>
                  <input 
                    type="email" 
                    value={settings.digestEmail}
                    onChange={(e) => settings.setDigestEmail(e.target.value)}
                    placeholder="Enter email..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl py-3 px-4 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 min-h-[48px]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Data Management */}
        <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-slate-700 flex items-center gap-3">
            <Database className="w-5 h-5 text-indigo-400" />
            <h3 className="text-lg font-bold text-slate-100">Data Management</h3>
          </div>
          <div className="p-4 sm:p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <label className="text-sm font-bold text-slate-400">Data Retention Period</label>
                <select 
                  value={settings.dataRetention}
                  onChange={(e) => settings.setDataRetention(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl py-3 px-4 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 min-h-[48px]"
                >
                  <option value="30">30 Days</option>
                  <option value="90">90 Days</option>
                  <option value="365">365 Days</option>
                </select>
                <p className="text-xs text-slate-500 flex items-center gap-2">
                  <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                  Old leads will be automatically archived.
                </p>
              </div>
              <div className="flex flex-col justify-end gap-3">
                <button className="flex items-center justify-center gap-2 bg-slate-900 border border-slate-700 text-slate-300 px-6 py-3 rounded-xl font-bold hover:bg-slate-700 transition-all min-h-[48px]">
                  <Download className="w-4 h-4" />
                  Export CSV
                </button>
                <button className="flex items-center justify-center gap-2 bg-slate-900 border border-slate-700 text-slate-300 px-6 py-3 rounded-xl font-bold hover:bg-slate-700 transition-all min-h-[48px]">
                  <RefreshCw className="w-4 h-4" />
                  Backup Now
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Scoring Criteria */}
        <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-slate-700 flex items-center gap-3">
            <Sliders className="w-5 h-5 text-indigo-400" />
            <h3 className="text-lg font-bold text-slate-100">Scoring Criteria</h3>
          </div>
          <div className="p-4 sm:p-6 space-y-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-slate-400">Minimum Qualification Score</label>
                <span className="text-sm font-bold text-indigo-400">{settings.minScore} / 10</span>
              </div>
              <input 
                type="range" 
                min="1" 
                max="10" 
                step="0.5"
                value={settings.minScore}
                onChange={(e) => settings.setMinScore(parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <label className="text-sm font-bold text-slate-400 flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  Automation Rules
                </label>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 bg-slate-900/50 rounded-xl border border-slate-700 min-h-[56px]">
                    <span className="text-xs font-medium text-slate-300">Auto-score new leads</span>
                    <div className="w-10 h-5 bg-indigo-500 rounded-full relative">
                      <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-slate-900/50 rounded-xl border border-slate-700 min-h-[56px] opacity-60">
                    <div className="flex flex-col">
                      <span className="text-xs font-medium text-slate-300">Auto-generate weekly posts</span>
                      <span className="text-[10px] text-indigo-400 font-bold">Coming soon</span>
                    </div>
                    <div className="w-10 h-5 bg-slate-700 rounded-full relative cursor-not-allowed">
                      <div className="absolute left-1 top-1 w-3 h-3 bg-white/50 rounded-full" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <CustomThemeModal 
        isOpen={isCustomThemeModalOpen} 
        onClose={() => setIsCustomThemeModalOpen(false)} 
      />
    </div>
  );
}
