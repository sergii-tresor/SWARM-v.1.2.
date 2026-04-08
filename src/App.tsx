import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, GitBranch, Calendar,
  Settings as SettingsIcon, Search, Bell, Menu, X, Pause, Zap
} from 'lucide-react';
import Dashboard from './pages/Dashboard';
import Pipeline from './pages/Pipeline';
import Leads from './pages/Leads';
import Content from './pages/Content';
import Settings from './pages/Settings';

const NAV_ITEMS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/leads',     icon: Users,           label: 'Leads'     },
  { to: '/pipeline',  icon: GitBranch,       label: 'Pipeline'  },
  { to: '/content',   icon: Calendar,        label: 'Content'   },
  { to: '/settings',  icon: SettingsIcon,    label: 'Settings'  },
];

// ── Sidebar nav item ──────────────────────────────────────────────────────────
function NavItem({ to, icon: Icon, label, onClick }: { to: string; icon: any; label: string; onClick?: () => void }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        `flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-medium ${
          isActive
            ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
        }`
      }
    >
      <Icon className="w-4 h-4 flex-shrink-0" />
      {label}
    </NavLink>
  );
}

// ── Sidebar content ───────────────────────────────────────────────────────────
function SidebarContent({ onNav }: { onNav?: () => void }) {
  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-5 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-500 flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.5)] flex-shrink-0">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-bold text-base text-white block leading-none">SWARM</span>
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">AI Lead Engine</span>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto custom-scrollbar">
        {NAV_ITEMS.map(item => (
          <NavItem key={item.to} {...item} onClick={onNav} />
        ))}
      </nav>

      {/* Bottom: System Status + User */}
      <div className="p-4 border-t border-slate-800/80 space-y-4">
        <div className="bg-[#1E293B] rounded-xl p-3 border border-slate-700/50">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-300">System Status</span>
            <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
          </div>
          <button className="w-full flex items-center justify-center gap-2 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors border border-slate-700 text-xs font-medium">
            <Pause className="w-3.5 h-3.5" /> Pause
          </button>
        </div>

        <div className="flex items-center gap-3 px-1">
          <img
            src="https://i.pravatar.cc/150?u=a042581f4e29026024d"
            alt="Profile"
            className="w-8 h-8 rounded-full object-cover border border-slate-600 flex-shrink-0"
          />
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-200 truncate">Admin User</p>
            <p className="text-xs text-slate-500 truncate">pimplanding@gmail.com</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Breadcrumb ────────────────────────────────────────────────────────────────
function Breadcrumb() {
  const { pathname } = useLocation();
  const label = NAV_ITEMS.find(n => pathname.startsWith(n.to))?.label ?? 'Dashboard';
  return (
    <span className="text-sm font-medium text-slate-400">
      SWARM <span className="mx-1.5 text-slate-600">/</span>
      <span className="text-slate-200">{label}</span>
    </span>
  );
}

// ── Inner App (needs Router context) ─────────────────────────────────────────
function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen bg-[#0F172A] text-slate-200 overflow-hidden">

      {/* ── Desktop Sidebar ── */}
      <aside className="hidden md:flex flex-col w-60 flex-shrink-0 border-r border-slate-800/80 bg-[#0F172A]">
        <SidebarContent />
      </aside>

      {/* ── Mobile Sidebar Overlay ── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-[#0D1526] border-r border-slate-800
        transform transition-transform duration-300 md:hidden flex flex-col
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="absolute top-4 right-4">
          <button
            onClick={() => setMobileOpen(false)}
            className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <SidebarContent onNav={() => setMobileOpen(false)} />
      </aside>

      {/* ── Main Content ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Header */}
        <header className="h-14 border-b border-slate-800/80 flex items-center justify-between px-4 sm:px-6 flex-shrink-0 bg-[#0F172A] gap-4">
          <div className="flex items-center gap-3">
            {/* Mobile burger */}
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Breadcrumb />
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Search – hidden on very small screens */}
            <div className="relative hidden sm:block">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Global search..."
                className="bg-[#1E293B] text-sm text-slate-200 rounded-full pl-9 pr-4 py-1.5 w-48 lg:w-64 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 border border-slate-700/50 transition-all focus:w-56 lg:focus:w-72"
              />
            </div>

            <button
              className="relative p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-red-500 border border-[#0F172A]" />
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6 lg:p-8">
          <Routes>
            <Route path="/"          element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/leads"     element={<Leads />} />
            <Route path="/pipeline"  element={<Pipeline />} />
            <Route path="/content"   element={<Content />} />
            <Route path="/settings"  element={<Settings />} />
            <Route path="*"          element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
