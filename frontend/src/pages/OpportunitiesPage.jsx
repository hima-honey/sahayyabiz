import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bookmark, BookmarkCheck, ArrowRight, Home, IndianRupee } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import SpeakButton from '../components/SpeakButton';
import VoiceInputButton from '../components/VoiceInputButton';
import SampleBadge from '../components/SampleBadge';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = [
  'All',
  'Apparel & Stitching',
  'Food & Spices',
  'Crafts & Eco-Packaging',
  'Personal Care & Home',
  'Agri & Allied',
  'Services & Wellness',
  'Digital & Micro-Services',
];

export default function OpportunitiesPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [maxBudget, setMaxBudget] = useState(15000);
  const [homeOnly, setHomeOnly] = useState(false);
  const [notice, setNotice] = useState('');

  const fetchOpportunities = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category !== 'All') params.set('category', category);
      if (maxBudget < 15000) params.set('max_budget', String(maxBudget));
      if (homeOnly) params.set('home_based', 'true');
      if (search.trim()) params.set('q', search.trim());
      const data = await apiRequest(`/api/opportunities?${params.toString()}`);
      setOpportunities(data.opportunities || []);
    } catch (err) {
      setNotice(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOpportunities();
  }, [category, maxBudget, homeOnly]);

  const handleToggleSave = async (oppId) => {
    if (!isAuthenticated) {
      setNotice('Please sign in (or click 1-Click Demo Login) to save opportunities to your Dashboard.');
      return;
    }
    try {
      const data = await apiRequest(`/api/opportunities/${oppId}/save`, { method: 'POST' });
      setOpportunities((prev) =>
        prev.map((o) => (o.id === oppId ? { ...o, is_saved: data.is_saved } : o))
      );
      setNotice(data.is_saved ? 'Saved to your Dashboard!' : 'Removed from saved list.');
    } catch (err) {
      setNotice(err.message);
    }
  };

  const handleStartPlan = (opp) => {
    const params = new URLSearchParams({
      name: opp.title,
      category: opp.category,
      budget: String(opp.startup_cost_min),
      skills: (opp.required_skills || []).join(', '),
    });
    navigate(`/planner?${params.toString()}`);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Opportunity Explorer"
        sampleLabel="Illustrative Business Models"
        title="Explore Low-Investment Business Opportunities"
        description="Filter micro-enterprises by your starting budget, existing skill, and home-based flexibility. Tap Listen on any card to hear the starter steps."
        speakText="Explore low-investment business opportunities tailored for rural and semi-urban women entrepreneurs. Filter by budget, category, or speak a skill keyword."
      />

      <section className="py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Filters */}
          <div className="card-surface p-5 sm:p-6">
            <div className="grid gap-4 md:grid-cols-12 md:items-end">
              <div className="md:col-span-5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900/70">
                  Search Skill or Idea
                </label>
                <div className="mt-1.5 flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-3 h-4 w-4 text-forest-900/45" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && fetchOpportunities()}
                      placeholder="e.g., tailoring, pickle, mushroom, millet..."
                      className="input-field pl-10"
                    />
                  </div>
                  <VoiceInputButton
                    compact
                    label="Speak"
                    onTranscript={(t) => {
                      setSearch(t);
                      setTimeout(fetchOpportunities, 50);
                    }}
                  />
                  <button type="button" onClick={fetchOpportunities} className="btn-primary py-2">
                    Search
                  </button>
                </div>
              </div>

              <div className="md:col-span-3">
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900/70">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="input-field mt-1.5"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900/70">
                  Max Start Budget: ₹{maxBudget.toLocaleString()}
                </label>
                <input
                  type="range"
                  min={1500}
                  max={15000}
                  step={500}
                  value={maxBudget}
                  onChange={(e) => setMaxBudget(Number(e.target.value))}
                  className="mt-3 w-full accent-terracotta-600"
                />
              </div>

              <div className="md:col-span-2">
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-cream-300 bg-cream-50 px-3 py-2.5 text-xs font-semibold text-forest-900">
                  <input
                    type="checkbox"
                    checked={homeOnly}
                    onChange={(e) => setHomeOnly(e.target.checked)}
                    className="h-4 w-4 accent-forest-900"
                  />
                  <span>Home-Based Only</span>
                </label>
              </div>
            </div>
          </div>

          {notice && (
            <div className="mt-4 flex items-center justify-between rounded-xl border border-terracotta-500/30 bg-terracotta-50 px-4 py-3 text-sm text-terracotta-700">
              <span>{notice}</span>
              <button
                type="button"
                onClick={() => setNotice('')}
                className="text-xs font-bold underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Grid */}
          {loading ? (
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-96 animate-pulse rounded-2xl bg-cream-200" />
              ))}
            </div>
          ) : opportunities.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-cream-300 bg-white p-10 text-center">
              <p className="font-display text-xl font-bold text-forest-950">
                No matching business opportunities found
              </p>
              <p className="mt-2 text-sm text-forest-950/70">
                Try increasing your max budget slider or asking Sahaya AI for a custom idea.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {opportunities.map((opp) => (
                <article key={opp.id} className="card-surface flex flex-col overflow-hidden">
                  <div className="relative h-44 bg-cream-200">
                    <img
                      src={opp.image || '/images/hero-entrepreneur.png'}
                      alt={opp.title}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute left-3 top-3 flex gap-1.5">
                      <SampleBadge label={opp.sample_label || 'Sample Model'} className="bg-white/95" />
                      {opp.home_based && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-forest-900/90 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                          <Home className="h-3 w-3" /> Home-Based
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleSave(opp.id)}
                      className="absolute right-3 top-3 rounded-full bg-white/95 p-2 text-forest-900 shadow hover:bg-white"
                      aria-label={opp.is_saved ? 'Unsave opportunity' : 'Save opportunity'}
                    >
                      {opp.is_saved ? (
                        <BookmarkCheck className="h-4 w-4 text-terracotta-600" />
                      ) : (
                        <Bookmark className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-terracotta-700">
                          {opp.category}
                        </span>
                        <span className="rounded-full bg-forest-50 px-2.5 py-0.5 text-[11px] font-semibold text-forest-800">
                          {opp.difficulty}
                        </span>
                      </div>

                      <h3 className="mt-2 font-display text-xl font-bold text-forest-950">
                        {opp.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-forest-950/75">
                        {opp.summary}
                      </p>

                      <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl bg-cream-100 p-3 text-xs">
                        <div>
                          <span className="block text-forest-950/60">Startup Capital</span>
                          <span className="mt-0.5 inline-flex items-center font-bold text-forest-950">
                            <IndianRupee className="h-3 w-3" />
                            {opp.startup_cost_min?.toLocaleString()}–{opp.startup_cost_max?.toLocaleString()}
                          </span>
                        </div>
                        <div>
                          <span className="block text-forest-950/60">Est. Monthly Income</span>
                          <span className="mt-0.5 inline-flex items-center font-bold text-forest-800">
                            <IndianRupee className="h-3 w-3" />
                            {opp.monthly_income_min?.toLocaleString()}–{opp.monthly_income_max?.toLocaleString()}
                          </span>
                        </div>
                      </div>

                      <ul className="mt-4 space-y-1.5 text-xs text-forest-950/75">
                        {(opp.starter_steps || []).slice(0, 3).map((step, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta-600" />
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-2 border-t border-cream-200 pt-4">
                      <SpeakButton
                        id={`opp-${opp.id}`}
                        text={`${opp.title}. ${opp.summary}. Startup cost ${opp.startup_cost_min} to ${opp.startup_cost_max} rupees. Starter steps: ${(opp.starter_steps || []).join('. ')}`}
                        compact
                      />
                      <button
                        type="button"
                        onClick={() => handleStartPlan(opp)}
                        className="btn-primary py-2 px-3.5 text-xs"
                      >
                        <span>Build Plan</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
