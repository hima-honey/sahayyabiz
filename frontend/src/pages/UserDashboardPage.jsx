import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  FileText,
  Calculator,
  MessageSquare,
  Store,
  Sparkles,
  ArrowRight,
  Mic,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import SpeakButton from '../components/SpeakButton';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function UserDashboardPage() {
  const { user, isAuthenticated, demoLogin } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadDashboard = async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const res = await apiRequest('/api/dashboard/user');
      setData(res);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div>
        <PageHeader
          eyebrow="Personal Workspace"
          title="User Dashboard"
          description="Sign in to track your saved business opportunities, 1-page business plans, pricing calculations, supplier quotes, and mentor sessions."
        />
        <section className="py-16">
          <div className="mx-auto max-w-xl px-4 text-center">
            <div className="card-surface p-8">
              <h2 className="font-display text-2xl font-bold text-forest-950">
                Sign In to Access Your Business Workspace
              </h2>
              <p className="mt-2 text-sm text-forest-950/75">
                Log in with your account or launch the clearly labelled Demo Entrepreneur Account in
                one click.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => demoLogin('entrepreneur')}
                  className="btn-accent"
                >
                  <Sparkles className="h-4 w-4" /> 1-Click Demo Entrepreneur
                </button>
                <Link to="/auth" className="btn-primary">
                  Login / Register
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const stats = data?.stats || {};
  const summaryVoice = `Welcome ${user?.name}. You have ${stats.plans_count || 0} saved business plans, ${stats.pricing_count || 0} saved price sheets, and ${stats.mentor_bookings_count || 0} mentor requests.`;

  return (
    <div>
      <PageHeader
        eyebrow="Entrepreneur Workspace"
        title={`Namaste, ${user?.name}`}
        description={`${user?.location || 'India'} • Primary Skill: ${user?.primary_skill || 'Getting Started'}`}
        speakText={summaryVoice}
        rightContent={
          <div className="flex flex-wrap gap-2">
            <Link to="/ai-companion" className="btn-accent">
              <Mic className="h-4 w-4" /> Ask Sahaya
            </Link>
            <Link to="/planner" className="btn-primary">
              New Plan
            </Link>
          </div>
        }
      />

      <section className="py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Stats */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              icon={Bookmark}
              label="Saved Opportunities"
              value={stats.saved_opportunities_count ?? 0}
              hint="From Opportunity Explorer"
            />
            <StatCard
              icon={FileText}
              label="Business Plans"
              value={stats.plans_count ?? 0}
              hint="Ready to share or print"
              accent="orange"
            />
            <StatCard
              icon={Calculator}
              label="Price Sheets"
              value={stats.pricing_count ?? 0}
              hint="Protected profit margins"
            />
            <StatCard
              icon={MessageSquare}
              label="Mentor & AI Turns"
              value={(stats.mentor_bookings_count ?? 0) + (stats.ai_messages_count ?? 0)}
              hint="Guidance interactions"
              accent="orange"
            />
          </div>

          {loading ? (
            <div className="h-40 animate-pulse rounded-2xl bg-cream-200" />
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Saved Opportunities */}
              <div className="card-surface p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold text-forest-950">
                    Saved Opportunities
                  </h2>
                  <Link
                    to="/opportunities"
                    className="inline-flex items-center gap-1 text-xs font-bold text-terracotta-700"
                  >
                    Browse All <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                {data?.saved_opportunities?.length ? (
                  <div className="mt-4 space-y-3">
                    {data.saved_opportunities.map((o) => (
                      <div
                        key={o.id}
                        className="flex items-center justify-between rounded-xl bg-cream-50 p-3.5 text-sm"
                      >
                        <div>
                          <p className="font-bold text-forest-950">{o.title}</p>
                          <p className="text-xs text-forest-950/65">
                            Start: ₹{o.startup_cost_min?.toLocaleString()}–₹
                            {o.startup_cost_max?.toLocaleString()}
                          </p>
                        </div>
                        <SpeakButton id={`dash-opp-${o.id}`} text={`${o.title}. ${o.summary}`} compact />
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-forest-950/65">
                    No saved opportunities yet. Bookmark ideas in Explore Opportunities!
                  </p>
                )}
              </div>

              {/* Business Plans */}
              <div className="card-surface p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold text-forest-950">
                    Your Business Plans
                  </h2>
                  <Link
                    to="/planner"
                    className="inline-flex items-center gap-1 text-xs font-bold text-terracotta-700"
                  >
                    Create Plan <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                {data?.business_plans?.length ? (
                  <div className="mt-4 space-y-3">
                    {data.business_plans.map((p) => (
                      <div key={p.id} className="rounded-xl bg-cream-50 p-3.5 text-sm">
                        <div className="flex items-center justify-between">
                          <p className="font-bold text-forest-950">{p.business_name}</p>
                          <span className="text-xs font-bold text-forest-800">
                            Budget: ₹{Number(p.startup_budget || 0).toLocaleString()}
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-forest-950/70">
                          {p.executive_summary}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-forest-950/65">
                    No saved plans yet. Build your 1-page plan in Business Planner.
                  </p>
                )}
              </div>

              {/* Pricing Sheets */}
              <div className="card-surface p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold text-forest-950">
                    Saved Pricing Calculations
                  </h2>
                  <Link
                    to="/pricing"
                    className="inline-flex items-center gap-1 text-xs font-bold text-terracotta-700"
                  >
                    Open Calculator <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                {data?.pricing_calculations?.length ? (
                  <div className="mt-4 space-y-3">
                    {data.pricing_calculations.map((c) => (
                      <div
                        key={c.id}
                        className="flex items-center justify-between rounded-xl bg-cream-50 p-3.5 text-xs"
                      >
                        <div>
                          <p className="text-sm font-bold text-forest-950">{c.product_name}</p>
                          <p className="text-forest-950/65">
                            Unit cost: ₹{c.result?.unit_cost} • Retail: ₹{c.result?.retail_unit_price}
                          </p>
                        </div>
                        <span className="font-bold text-forest-800">
                          +₹{c.result?.profit_per_unit}/{c.unit_label}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-forest-950/65">
                    No saved pricing sheets yet. Calculate your product price in Smart Pricing.
                  </p>
                )}
              </div>

              {/* Mentor Bookings & Supplier Quotes */}
              <div className="card-surface p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold text-forest-950">
                    Mentor & Supplier Activity
                  </h2>
                  <Link
                    to="/mentors"
                    className="inline-flex items-center gap-1 text-xs font-bold text-terracotta-700"
                  >
                    Connect <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <div className="mt-4 space-y-3">
                  {(data?.mentor_bookings || []).map((b) => (
                    <div key={b.id} className="rounded-xl bg-cream-50 p-3.5 text-xs">
                      <p className="font-bold text-forest-950">Mentor: {b.mentor_name}</p>
                      <p className="mt-0.5 text-forest-950/75">{b.question}</p>
                      <span className="mt-1 inline-block rounded-full bg-forest-100 px-2 py-0.5 text-[10px] font-bold text-forest-900">
                        {b.status}
                      </span>
                    </div>
                  ))}
                  {(data?.supplier_quotes || []).map((q) => (
                    <div key={q.id} className="rounded-xl bg-cream-50 p-3.5 text-xs">
                      <p className="flex items-center gap-1 font-bold text-forest-950">
                        <Store className="h-3.5 w-3.5 text-terracotta-600" /> {q.supplier_name}
                      </p>
                      <p className="mt-0.5 text-forest-950/75">
                        {q.item_needed} ({q.quantity})
                      </p>
                    </div>
                  ))}
                  {!data?.mentor_bookings?.length && !data?.supplier_quotes?.length && (
                    <p className="text-sm text-forest-950/65">
                      No mentor bookings or supplier quotes yet.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
