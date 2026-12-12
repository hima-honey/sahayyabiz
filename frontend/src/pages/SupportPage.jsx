import React, { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, Landmark, Sparkles, FileCheck2 } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import SpeakButton from '../components/SpeakButton';
import { apiRequest } from '../utils/api';

export default function SupportPage() {
  const [schemes, setSchemes] = useState([]);
  const [recommended, setRecommended] = useState(null);
  const [stage, setStage] = useState('Idea Stage');
  const [sector, setSector] = useState('Food & Spices');
  const [inShg, setInShg] = useState(false);

  useEffect(() => {
    apiRequest('/api/support/schemes')
      .then((d) => setSchemes(d.schemes || []))
      .catch(() => {});
  }, []);

  const runEligibility = async (e) => {
    e.preventDefault();
    try {
      const data = await apiRequest('/api/support/eligibility-check', {
        method: 'POST',
        body: JSON.stringify({ stage, sector, in_shg: inShg, has_aadhaar_bank: true }),
      });
      setRecommended(data.recommended || []);
    } catch {
      // ignore
    }
  };

  const displayList = recommended || schemes;

  return (
    <div>
      <PageHeader
        eyebrow="Schemes, Loans & Documents"
        title="Business Support Navigator"
        description="Discover collateral-free women's micro-loans, Self-Help Group (SHG) funds, subsidies, and free Udyam registration—plus exact documents to keep ready before visiting a bank."
        speakText="Business Support Navigator helps you check eligibility for collateral-free micro-loans, women self-help group funds, and government subsidies."
      />

      <section className="py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Interactive Eligibility Checker */}
          <form onSubmit={runEligibility} className="card-surface bg-gradient-to-r from-cream-100 to-forest-50 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-terracotta-600" />
                <h2 className="font-display text-xl font-bold text-forest-950">
                  Quick Scheme Eligibility Helper
                </h2>
              </div>
              {recommended && (
                <button
                  type="button"
                  onClick={() => setRecommended(null)}
                  className="text-xs font-bold text-forest-900 underline"
                >
                  Show All Schemes
                </button>
              )}
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-4 md:items-end">
              <div>
                <label className="block text-xs font-semibold uppercase text-forest-900/70">
                  Your Stage
                </label>
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value)}
                  className="input-field mt-1.5"
                >
                  <option value="Idea Stage">Idea Stage</option>
                  <option value="Starting Out">Starting Out</option>
                  <option value="Growing">Growing</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-forest-900/70">
                  Business Sector
                </label>
                <select
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                  className="input-field mt-1.5"
                >
                  <option value="Food & Spices">Food & Spices</option>
                  <option value="Apparel & Stitching">Apparel & Stitching</option>
                  <option value="Crafts & Eco-Packaging">Crafts & Eco-Packaging</option>
                  <option value="General">General Services / Retail</option>
                </select>
              </div>
              <div>
                <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-cream-300 bg-white px-4 py-2.5 text-xs font-semibold text-forest-950">
                  <input
                    type="checkbox"
                    checked={inShg}
                    onChange={(e) => setInShg(e.target.checked)}
                    className="h-4 w-4 accent-forest-900"
                  />
                  <span>Member of Women’s SHG</span>
                </label>
              </div>
              <button type="submit" className="btn-primary py-2.5">
                Check Best Matches
              </button>
            </div>
          </form>

          {/* Schemes Grid */}
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {displayList.map((s) => (
              <article key={s.id} className="card-surface flex flex-col justify-between p-6">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-forest-100 px-3 py-1 text-xs font-bold text-forest-900">
                      <Landmark className="h-3.5 w-3.5" /> {s.category}
                    </span>
                    {s.women_priority && (
                      <span className="rounded-full bg-terracotta-100 px-2.5 py-0.5 text-[11px] font-bold text-terracotta-700">
                        Women Priority
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 font-display text-xl font-bold text-forest-950">{s.name}</h3>
                  <p className="text-xs font-semibold text-forest-800">{s.provider}</p>
                  <p className="mt-3 text-sm leading-relaxed text-forest-950/80">
                    {s.benefit_summary}
                  </p>

                  {s.match_reasons && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {s.match_reasons.map((r) => (
                        <span
                          key={r}
                          className="rounded-full bg-forest-900 px-2.5 py-0.5 text-[11px] font-semibold text-white"
                        >
                          ✓ {r}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-4 grid gap-4 rounded-xl bg-cream-100 p-4 sm:grid-cols-2">
                    <div>
                      <p className="text-[11px] font-bold uppercase text-forest-900/70">
                        Who Can Apply
                      </p>
                      <ul className="mt-1.5 space-y-1 text-xs text-forest-950/80">
                        {(s.eligibility || []).map((el, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest-800" />
                            <span>{el}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="flex items-center gap-1 text-[11px] font-bold uppercase text-forest-900/70">
                        <FileCheck2 className="h-3.5 w-3.5" /> Documents Needed
                      </p>
                      <ul className="mt-1.5 space-y-1 text-xs text-forest-950/80">
                        {(s.documents || []).map((doc, i) => (
                          <li key={i}>• {doc}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-cream-200 pt-4">
                  <SpeakButton
                    id={`scheme-${s.id}`}
                    text={`${s.name}. ${s.benefit_summary}. Documents needed: ${(s.documents || []).join(', ')}.`}
                    compact
                  />
                  {s.official_reference && (
                    <a
                      href={s.official_reference}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-900 hover:text-terracotta-700"
                    >
                      <span>Official Portal</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
