import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  ChevronDown,
  Mic,
  Volume2,
  VolumeX,
  Sprout,
  UserCircle2,
  ShieldCheck,
  LogOut,
  Globe,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useVoice, VOICE_LANGUAGES } from '../context/VoiceContext';

const TOOL_LINKS = [
  { to: '/planner', label: 'Business Planner' },
  { to: '/pricing', label: 'Smart Pricing Calculator' },
  { to: '/demand', label: 'Local Demand Intelligence' },
  { to: '/support', label: 'Business Support Navigator' },
];

const CONNECT_LINKS = [
  { to: '/suppliers', label: 'Supplier Discovery' },
  { to: '/customers', label: 'Customer Connect' },
  { to: '/mentors', label: 'Mentor Connect' },
];

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const {
    language,
    setLanguage,
    isSpeaking,
    stopSpeaking,
    isListeningCommand,
    handleGlobalVoiceCommand,
  } = useVoice();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);

  const navLinkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-forest-900 text-white'
        : 'text-forest-950/80 hover:bg-cream-200/70 hover:text-forest-950'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-cream-300/80 bg-cream-50/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-900 text-cream-50 shadow-soft">
            <Sprout className="h-5 w-5 text-terracotta-500" />
          </span>
          <div>
            <span className="font-display text-xl font-bold tracking-tight text-forest-950">
              SahayaBiz
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-forest-800">
              Voice-First Livelihoods
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About
          </NavLink>
          <NavLink to="/opportunities" className={navLinkClass}>
            Opportunities
          </NavLink>
          <NavLink to="/ai-companion" className={navLinkClass}>
            AI Companion
          </NavLink>

          {/* Business Tools Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setOpenMenu('tools')}
            onMouseLeave={() => setOpenMenu(null)}
          >
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'tools' ? null : 'tools')}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-forest-950/80 hover:bg-cream-200/70 hover:text-forest-950"
            >
              <span>Business Tools</span>
              <ChevronDown className="h-4 w-4" />
            </button>
            {openMenu === 'tools' && (
              <div className="absolute left-0 top-full w-64 pt-1">
                <div className="rounded-2xl border border-cream-300 bg-white p-2 shadow-xl">
                  {TOOL_LINKS.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setOpenMenu(null)}
                      className={({ isActive }) =>
                        `block rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                          isActive
                            ? 'bg-forest-900 text-white'
                            : 'text-forest-950 hover:bg-cream-100'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Ecosystem Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setOpenMenu('connect')}
            onMouseLeave={() => setOpenMenu(null)}
          >
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'connect' ? null : 'connect')}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-forest-950/80 hover:bg-cream-200/70 hover:text-forest-950"
            >
              <span>Connect</span>
              <ChevronDown className="h-4 w-4" />
            </button>
            {openMenu === 'connect' && (
              <div className="absolute left-0 top-full w-56 pt-1">
                <div className="rounded-2xl border border-cream-300 bg-white p-2 shadow-xl">
                  {CONNECT_LINKS.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setOpenMenu(null)}
                      className={({ isActive }) =>
                        `block rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                          isActive
                            ? 'bg-forest-900 text-white'
                            : 'text-forest-950 hover:bg-cream-100'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  ))}
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {/* Language Switcher */}
          <label className="hidden sm:flex items-center gap-1.5 rounded-xl border border-cream-300 bg-white px-2.5 py-1.5 text-xs font-medium text-forest-900">
            <Globe className="h-3.5 w-3.5 text-forest-700" />
            <select
              aria-label="Voice language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-transparent text-xs font-semibold focus:outline-none"
            >
              {VOICE_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label.split(' ')[0]}
                </option>
              ))}
            </select>
          </label>

          {/* Voice Nav Button */}
          <button
            type="button"
            onClick={handleGlobalVoiceCommand}
            title="Voice navigation or ask Sahaya"
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
              isListeningCommand
                ? 'animate-pulse-ring bg-terracotta-600 text-white'
                : 'border border-terracotta-600/30 bg-terracotta-50 text-terracotta-700 hover:bg-terracotta-100'
            }`}
          >
            <Mic className="h-4 w-4" />
            <span className="hidden xl:inline">{isListeningCommand ? 'Listening...' : 'Voice'}</span>
          </button>

          {isSpeaking && (
            <button
              type="button"
              onClick={stopSpeaking}
              title="Stop voice readout"
              className="inline-flex items-center gap-1 rounded-xl bg-forest-900 px-2.5 py-2 text-xs font-semibold text-white"
            >
              <VolumeX className="h-4 w-4" />
            </button>
          )}

          {isAuthenticated ? (
            <div className="hidden md:flex items-center gap-1.5">
              <NavLink to="/dashboard" className={navLinkClass}>
                <span className="inline-flex items-center gap-1.5">
                  <UserCircle2 className="h-4 w-4" />
                  Dashboard
                </span>
              </NavLink>
              {isAdmin && (
                <NavLink to="/admin" className={navLinkClass}>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4" />
                    Admin
                  </span>
                </NavLink>
              )}
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="rounded-lg p-2 text-forest-950/70 hover:bg-cream-200 hover:text-forest-950"
                title={`Signed in as ${user?.name}. Click to sign out.`}
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-1.5">
              <NavLink to="/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
              <Link
                to="/auth"
                className="rounded-xl bg-forest-900 px-4 py-2 text-xs font-semibold text-white shadow-soft hover:bg-forest-800"
              >
                Login / Join
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-xl border border-cream-300 bg-white p-2 text-forest-950 lg:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-cream-300 bg-cream-50 px-4 py-4 lg:hidden">
          <div className="grid gap-1">
            <NavLink to="/" end onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/about" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              About SahayaBiz
            </NavLink>
            <NavLink to="/opportunities" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Explore Business Opportunities
            </NavLink>
            <NavLink to="/ai-companion" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              AI Business Companion
            </NavLink>
            <div className="mt-2 px-3 text-[11px] font-bold uppercase tracking-wider text-forest-800">
              Planning & Finance
            </div>
            {TOOL_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-2 px-3 text-[11px] font-bold uppercase tracking-wider text-forest-800">
              Market & Mentors
            </div>
            {CONNECT_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-2 border-t border-cream-300 pt-3 flex flex-wrap gap-2">
              <Link
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="btn-secondary flex-1 py-2 text-xs"
              >
                User Dashboard
              </Link>
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="btn-secondary flex-1 py-2 text-xs"
              >
                Admin Dashboard
              </Link>
              <Link
                to="/auth"
                onClick={() => setMobileOpen(false)}
                className="btn-primary w-full py-2.5 text-xs"
              >
                {isAuthenticated ? `Account: ${user?.name}` : 'Login & Registration'}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
