import React, { useEffect, useState } from 'react';
import { TrendingUp, MapPin, Calendar, Search } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import SampleBadge from '../components/SampleBadge';
import SpeakButton from '../components/SpeakButton';
import { apiRequest } from '../utils/api';

export default function DemandPage() {
  const [signals, setSignals] = useState([]);
  const [states, setStates] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedState, setSelectedState] = useState('All');
  const [selectedCat, setSelectedCat] = useState('All');
  const [search, setSearch] = useState('');

  const loadDemand = async () => {
    try {
      const params = new URLSearchParams();
      if (selectedState !== 'All') params.set('state', selectedState);
      if (selectedCat !== 'All') params.set('category', selectedCat);
      if (search.trim()) params.set('q', search.trim());
      const data = await apiRequest(`/api/demand?${params.toString()}`);
      setSignals(data.signals || []);
      setStates(data.states || []);
      setCategories(data.categories || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadDemand();
  }, [selectedState, selectedCat]);

  return (
    <div>
      <PageHeader
        eyebrow="Market Signals"
        sampleLabel="Sample Regional Demand Data"
        title="Local Demand Intelligence"
        description="Understand which everyday goods and services have high unmet demand across rural and semi-urban clusters before committing your savings."
        speakText="Local Demand Intelligence shows illustrative regional demand scores, seasonal peaks, and underserved local buyer gaps."
      />

      <section className="py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="card-surface p-5">
            <div className="grid gap-4 md:grid-cols-4 md:items-end">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold uppercase text-forest-900/70">
                  Search Product or Cluster
                </label>
                <div className="mt-1.5 flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-forest-900/45" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="e.g., paneer, pickles, blouse, mushroom"
                      className="input-field pl-9"
                    />
                  </div>
                  <button type="button" onClick={loadDemand} className="btn-primary py-2">
                    Filter
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-forest-900/70">
                  State / Region
                </label>
                <select
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
                  className="input-field mt-1.5"
                >
                  <option value="All">All States</option>
                  {states.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-forest-900/70">
                  Category
                </label>
                <select
                  value={selectedCat}
                  onChange={(e) => setSelectedCat(e.target.value)}
                  className="input-field mt-1.5"
                >
                  <option value="All">All Categories</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Visual Bar Chart */}
          {signals.length > 0 && (
            <div className="card-surface mt-6 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-forest-950">
                  Demand Strength Comparison (Sample Index / 100)
                </h2>
                <SampleBadge label="Illustrative Demand Index" />
              </div>
              <div className="mt-5 space-y-3">
                {signals.slice(0, 6).map((s) => (
                  <div key={s.id} className="grid items-center gap-3 sm:grid-cols-12">
                    <div className="text-xs font-semibold text-forest-950 sm:col-span-4">
                      {s.product} <span className="text-forest-950/55">({s.state})</span>
                    </div>
                    <div className="sm:col-span-7">
                      <div className="h-3.5 w-full overflow-hidden rounded-full bg-cream-200">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-forest-800 to-terracotta-500 transition-all duration-500"
                          style={{ width: `${s.demand_score}%` }}
                        />
                      </div>
                    </div>
                    <div className="text-right text-xs font-bold text-forest-900 sm:col-span-1">
                      {s.demand_score}/100
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Cards */}
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {signals.map((sig) => (
              <div key={sig.id} className="card-surface p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <SampleBadge label="Sample Market Signal" />
                    <h3 className="mt-2 font-display text-xl font-bold text-forest-950">
                      {sig.product}
                    </h3>
                    <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-forest-800">
                      <MapPin className="h-3.5 w-3.5" /> {sig.district}, {sig.state}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-forest-900 px-3.5 py-2 text-center text-white">
                    <span className="block font-display text-xl font-bold">{sig.demand_score}</span>
                    <span className="text-[10px] uppercase tracking-wider text-cream-200">Score</span>
                  </div>
                </div>

                <p className="mt-4 rounded-xl bg-cream-100 p-3.5 text-sm leading-relaxed text-forest-950/80">
                  <strong className="text-forest-950">Local Gap:</strong> {sig.underserved_gap}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-forest-950/75">
                  <span className="inline-flex items-center gap-1 font-semibold text-terracotta-700">
                    <TrendingUp className="h-3.5 w-3.5" /> {sig.trend}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" /> Peak: {sig.season}
                  </span>
                  <span className="font-bold text-forest-950">
                    Avg Price: ₹{sig.avg_retail_price} • {sig.monthly_volume_est}
                  </span>
                </div>

                <div className="mt-4 border-t border-cream-200 pt-3">
                  <SpeakButton
                    id={`demand-${sig.id}`}
                    text={`${sig.product} in ${sig.district}, ${sig.state}. Demand score ${sig.demand_score} out of 100. ${sig.underserved_gap}`}
                    compact
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
