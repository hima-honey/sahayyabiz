import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, UserPlus, Sparkles, ShieldCheck } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import VoiceInputButton from '../components/VoiceInputButton';
import SampleBadge from '../components/SampleBadge';
import { useAuth } from '../context/AuthContext';
import { VOICE_LANGUAGES } from '../context/VoiceContext';

export default function AuthPage() {
  const { login, register, demoLogin } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [regForm, setRegForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    location: '',
    primary_skill: '',
    preferred_language: 'en-IN',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(identifier, password);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(regForm);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async (role) => {
    setError('');
    setLoading(true);
    try {
      await demoLogin(role);
      navigate(role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Account Access"
        title="Welcome to SahayaBiz"
        description="Sign in or create your personal workspace to save business plans, pricing sheets, opportunities, and mentor requests—or try a clearly labelled 1-Click Demo Account."
        speakText="Welcome to SahayaBiz Login and Registration. You can create your own account or explore immediately using a demo account."
      />

      <section className="py-12">
        <div className="mx-auto grid max-w-5xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Auth Form */}
          <div className="card-surface p-6 sm:p-8 lg:col-span-7">
            <div className="flex gap-2 rounded-xl bg-cream-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`flex-1 rounded-lg py-2.5 text-sm font-bold transition ${
                  mode === 'login' ? 'bg-forest-900 text-white shadow-soft' : 'text-forest-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className={`flex-1 rounded-lg py-2.5 text-sm font-bold transition ${
                  mode === 'register' ? 'bg-forest-900 text-white shadow-soft' : 'text-forest-900'
                }`}
              >
                Create Account
              </button>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-terracotta-500/40 bg-terracotta-50 px-4 py-3 text-xs font-semibold text-terracotta-700">
                {error}
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleLogin} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-forest-900/70">
                    Email or Phone Number
                  </label>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="you@example.com or 98XXXXXXXX"
                    className="input-field mt-1.5"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-forest-900/70">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="input-field mt-1.5"
                  />
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full py-3">
                  <LogIn className="h-4 w-4" />
                  <span>{loading ? 'Signing in...' : 'Sign In to SahayaBiz'}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-forest-900/70">
                    Full Name *
                  </label>
                  <div className="mt-1 flex gap-2">
                    <input
                      type="text"
                      required
                      value={regForm.name}
                      onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                      placeholder="Your name"
                      className="input-field"
                    />
                    <VoiceInputButton
                      compact
                      label="Speak"
                      onTranscript={(t) => setRegForm((f) => ({ ...f, name: t }))}
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase text-forest-900/70">
                      Email
                    </label>
                    <input
                      type="email"
                      value={regForm.email}
                      onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                      placeholder="name@example.com"
                      className="input-field mt-1"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-forest-900/70">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={regForm.phone}
                      onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                      placeholder="10-digit mobile"
                      className="input-field mt-1"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase text-forest-900/70">
                      Village / Town
                    </label>
                    <input
                      type="text"
                      value={regForm.location}
                      onChange={(e) => setRegForm({ ...regForm, location: e.target.value })}
                      placeholder="e.g., Warangal, Telangana"
                      className="input-field mt-1"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-forest-900/70">
                      Preferred Voice Language
                    </label>
                    <select
                      value={regForm.preferred_language}
                      onChange={(e) =>
                        setRegForm({ ...regForm, preferred_language: e.target.value })
                      }
                      className="input-field mt-1"
                    >
                      {VOICE_LANGUAGES.map((l) => (
                        <option key={l.code} value={l.code}>
                          {l.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-forest-900/70">
                    Primary Skill or Interest
                  </label>
                  <div className="mt-1 flex gap-2">
                    <input
                      type="text"
                      value={regForm.primary_skill}
                      onChange={(e) => setRegForm({ ...regForm, primary_skill: e.target.value })}
                      placeholder="e.g., Tailoring, Pickles, Crafts, Dairy"
                      className="input-field"
                    />
                    <VoiceInputButton
                      compact
                      label="Speak"
                      onTranscript={(t) => setRegForm((f) => ({ ...f, primary_skill: t }))}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-forest-900/70">
                    Password (min 6 chars) *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={regForm.password}
                    onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                    className="input-field mt-1"
                  />
                </div>

                <button type="submit" disabled={loading} className="btn-primary w-full py-3">
                  <UserPlus className="h-4 w-4" />
                  <span>{loading ? 'Creating Account...' : 'Create Free Account'}</span>
                </button>
              </form>
            )}
          </div>

          {/* One-Click Demo Accounts */}
          <div className="space-y-5 lg:col-span-5">
            <div className="card-surface bg-forest-950 p-6 text-cream-50">
              <SampleBadge label="Demo Accounts for Instant Testing" />
              <h2 className="mt-3 font-display text-2xl font-bold text-white">
                Try SahayaBiz in One Click
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-cream-200/80">
                Use these clearly labelled sample accounts to explore both the Woman Entrepreneur
                Workspace and the Platform Admin Dashboard immediately.
              </p>

              <div className="mt-6 space-y-3">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleDemo('entrepreneur')}
                  className="btn-accent w-full justify-between px-5 py-3.5"
                >
                  <span className="inline-flex items-center gap-2">
                    <Sparkles className="h-4 w-4" />
                    Demo Entrepreneur Sign-In
                  </span>
                  <span className="text-[11px] opacity-85">Anita Devi (Sample)</span>
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleDemo('admin')}
                  className="inline-flex w-full items-center justify-between rounded-xl border border-forest-700 bg-forest-900 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-forest-800"
                >
                  <span className="inline-flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-terracotta-500" />
                    Demo Admin Sign-In
                  </span>
                  <span className="text-[11px] text-cream-300">Operations View</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
