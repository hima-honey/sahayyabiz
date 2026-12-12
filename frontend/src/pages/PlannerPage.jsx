import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Sparkles, Save, Trash2, Printer, CheckCircle2, FileText } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import SpeakButton from '../components/SpeakButton';
import VoiceInputButton from '../components/VoiceInputButton';
import { apiRequest, getGuestKey } from '../utils/api';

const CATEGORIES = [
  'Food & Spices',
  'Apparel & Stitching',
  'Crafts & Eco-Packaging',
  'Personal Care & Home',
  'Agri & Allied',
  'Services & Wellness',
  'Digital & Micro-Services',
];

export default function PlannerPage() {
  const [searchParams] = useSearchParams();
  const guestKey = getGuestKey();

  const [form, setForm] = useState({
    business_name: searchParams.get('name') || '',
    category: searchParams.get('category') || 'Food & Spices',
    startup_budget: Number(searchParams.get('budget')) || 4500,
    location: 'Rural / Semi-Urban Cluster',
    skills: searchParams.get('skills') || '',
  });
  const [preview, setPreview] = useState(null);
  const [savedPlans, setSavedPlans] = useState([]);
  const [loadingGen, setLoadingGen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const loadPlans = async () => {
    try {
      const data = await apiRequest(`/api/plans?guest_key=${encodeURIComponent(guestKey)}`);
      setSavedPlans(data.plans || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!form.business_name.trim()) {
      setStatusMsg('Please enter a business name or idea first.');
      return;
    }
    setLoadingGen(true);
    setStatusMsg('');
    try {
      const data = await apiRequest('/api/plans/generate', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setPreview(data.generated);
    } catch (err) {
      setStatusMsg(err.message);
    } finally {
      setLoadingGen(false);
    }
  };

  const handleSavePlan = async () => {
    if (!form.business_name.trim()) return;
    setSaving(true);
    setStatusMsg('');
    try {
      await apiRequest('/api/plans', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          guest_key: guestKey,
          generated: preview,
        }),
      });
      setStatusMsg('Business plan saved to MongoDB! View it below or on your Dashboard.');
      await loadPlans();
    } catch (err) {
      setStatusMsg(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePlan = async (id) => {
    try {
      await apiRequest(`/api/plans/${id}?guest_key=${encodeURIComponent(guestKey)}`, {
        method: 'DELETE',
      });
      setSavedPlans((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="1-Page Action Plan"
        title="Business Planner"
        description="Build a clear, practical micro-business plan with equipment checklists, weekly launch steps, and realistic monthly revenue estimates—ready to print for SHG or Mudra bank discussions."
        speakText="Welcome to the Business Planner. Enter your business idea, startup budget, and skills to generate a clear one-page action plan."
      />

      <section className="py-10">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Builder Form */}
          <form onSubmit={handleGenerate} className="card-surface p-6 lg:col-span-5">
            <h2 className="font-display text-xl font-bold text-forest-950">
              1. Describe Your Idea
            </h2>

            <div className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900/70">
                  Business Name or Idea *
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    type="text"
                    required
                    value={form.business_name}
                    onChange={(e) => setForm({ ...form, business_name: e.target.value })}
                    placeholder="e.g., Lakshmi Homemade Pickles"
                    className="input-field"
                  />
                  <VoiceInputButton
                    compact
                    label="Speak"
                    onTranscript={(t) => setForm((f) => ({ ...f, business_name: t }))}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900/70">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="input-field mt-1.5"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900/70">
                  Starting Capital Budget (₹): ₹{Number(form.startup_budget).toLocaleString()}
                </label>
                <input
                  type="number"
                  min={500}
                  max={500000}
                  step={500}
                  value={form.startup_budget}
                  onChange={(e) => setForm({ ...form, startup_budget: Number(e.target.value) })}
                  className="input-field mt-1.5"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900/70">
                  Village / Town / Cluster
                </label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="input-field mt-1.5"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900/70">
                  Your Existing Skills
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    type="text"
                    value={form.skills}
                    onChange={(e) => setForm({ ...form, skills: e.target.value })}
                    placeholder="e.g., cooking, cutting, customer care"
                    className="input-field"
                  />
                  <VoiceInputButton
                    compact
                    label="Speak"
                    onTranscript={(t) => setForm((f) => ({ ...f, skills: t }))}
                  />
                </div>
              </div>

              <button type="submit" disabled={loadingGen} className="btn-primary w-full py-3">
                <Sparkles className="h-4 w-4" />
                <span>{loadingGen ? 'Generating Roadmap...' : 'Generate 1-Page Plan'}</span>
              </button>
            </div>

            {statusMsg && (
              <p className="mt-4 rounded-xl bg-forest-50 p-3 text-xs font-semibold text-forest-900">
                {statusMsg}
              </p>
            )}
          </form>

          {/* Plan Preview */}
          <div className="lg:col-span-7">
            {preview ? (
              <div className="card-surface p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-cream-200 pb-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-terracotta-700">
                      {form.category} • {form.location}
                    </span>
                    <h2 className="mt-1 font-display text-2xl font-bold text-forest-950">
                      {form.business_name}
                    </h2>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <SpeakButton
                      id="plan-preview"
                      text={`${form.business_name}. ${preview.executive_summary}. Weekly steps: ${(preview.weekly_roadmap || []).join(' ')}`}
                      compact
                    />
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="btn-secondary py-1.5 px-3 text-xs"
                    >
                      <Printer className="h-3.5 w-3.5" /> Print
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleSavePlan}
                      className="btn-accent py-1.5 px-3.5 text-xs"
                    >
                      <Save className="h-3.5 w-3.5" /> {saving ? 'Saving...' : 'Save Plan'}
                    </button>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-forest-950/80">
                  {preview.executive_summary}
                </p>

                <div className="mt-6 grid grid-cols-3 gap-3 rounded-2xl bg-cream-100 p-4 text-center">
                  <div>
                    <p className="text-[11px] font-semibold uppercase text-forest-950/60">
                      Est. Monthly Revenue
                    </p>
                    <p className="mt-1 font-display text-lg font-bold text-forest-950">
                      ₹{Number(preview.estimated_monthly_revenue || 0).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase text-forest-950/60">
                      Est. Monthly Profit
                    </p>
                    <p className="mt-1 font-display text-lg font-bold text-forest-800">
                      ₹{Number(preview.estimated_monthly_profit || 0).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase text-forest-950/60">
                      Breakeven
                    </p>
                    <p className="mt-1 font-display text-lg font-bold text-terracotta-700">
                      ~{preview.breakeven_months} mos
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid gap-6 md:grid-cols-2">
                  <div>
                    <h3 className="font-display text-base font-bold text-forest-950">
                      Equipment & Budget Split
                    </h3>
                    <ul className="mt-2.5 space-y-2 text-xs">
                      {(preview.equipment_checklist || []).map((eq, i) => (
                        <li
                          key={i}
                          className="flex items-center justify-between rounded-xl bg-cream-50 px-3 py-2"
                        >
                          <span className="font-medium text-forest-950">{eq.item}</span>
                          <span className="font-bold text-forest-900">
                            ₹{Number(eq.estimated_cost || 0).toLocaleString()}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-display text-base font-bold text-forest-950">
                      Likely Local Buyers
                    </h3>
                    <ul className="mt-2.5 space-y-2 text-xs text-forest-950/80">
                      {(preview.target_customers || []).map((c, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest-800" />
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-6">
                  <h3 className="font-display text-base font-bold text-forest-950">
                    First 4 Weeks Action Roadmap
                  </h3>
                  <div className="mt-2.5 space-y-2">
                    {(preview.weekly_roadmap || []).map((step, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-cream-200 bg-cream-50/70 px-4 py-2.5 text-xs leading-relaxed text-forest-950/85"
                      >
                        {step}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="card-surface flex h-full flex-col items-center justify-center p-10 text-center">
                <FileText className="h-12 w-12 text-forest-800/40" />
                <h3 className="mt-4 font-display text-xl font-bold text-forest-950">
                  Your 1-Page Plan Appears Here
                </h3>
                <p className="mt-2 max-w-md text-sm text-forest-950/70">
                  Fill in your business idea and starting budget on the left, then click Generate
                  1-Page Plan to view equipment split, weekly steps, and breakeven estimates.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Saved Plans List */}
        {savedPlans.length > 0 && (
          <div className="mx-auto mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl font-bold text-forest-950">
              Saved Business Plans ({savedPlans.length})
            </h2>
            <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {savedPlans.map((plan) => (
                <div key={plan.id} className="card-surface p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-terracotta-700">
                        {plan.category}
                      </span>
                      <h3 className="mt-1 font-display text-lg font-bold text-forest-950">
                        {plan.business_name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeletePlan(plan.id)}
                      className="rounded-lg p-1.5 text-forest-950/45 hover:bg-terracotta-50 hover:text-terracotta-700"
                      aria-label="Delete plan"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-forest-950/75">
                    {plan.executive_summary}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-cream-200 pt-3 text-xs">
                    <span className="font-semibold text-forest-900">
                      Budget: ₹{Number(plan.startup_budget || 0).toLocaleString()}
                    </span>
                    <span className="font-bold text-forest-800">
                      Est. Profit: ₹{Number(plan.estimated_monthly_profit || 0).toLocaleString()}/mo
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
