import React from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake, Mic, ShieldCheck, IndianRupee, ArrowRight } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import SampleBadge from '../components/SampleBadge';

const PILLARS = [
  {
    icon: Mic,
    title: 'Voice-First & Multilingual Dignity',
    desc: 'Many capable women hesitate to use complex apps filled with English financial jargon. SahayaBiz lets users speak naturally and listen to every card and calculator summary aloud.',
  },
  {
    icon: HeartHandshake,
    title: 'Built for Women Without Safety Nets',
    desc: 'Single mothers, widows, and women without family backing cannot risk large loans. Every business pathway emphasizes low startup budgets, small batch testing, and steady weekly cash flow.',
  },
  {
    icon: IndianRupee,
    title: 'Fair Pricing & Margin Protection',
    desc: 'Our Smart Pricing Calculator treats the entrepreneur’s own time and labour as a real cost—preventing burnout and underpricing.',
  },
  {
    icon: ShieldCheck,
    title: 'Transparent & Ethical Data',
    desc: 'SahayaBiz never fabricates verified suppliers or fake beneficiaries. Illustrative sample data is clearly labelled so users always know what is an example versus live input.',
  },
];

export default function AboutPage() {
  return (
    <div>
      <PageHeader
        eyebrow="About SahayaBiz"
        title="Turning Everyday Skills into Independent, Debt-Safe Livelihoods"
        description="SahayaBiz was designed around a simple truth: millions of rural and underserved women already possess valuable production skills—what they lack is safe, accessible business guidance and direct market links."
        speakText="About SahayaBiz. SahayaBiz is built to help rural and underserved women, including women without reliable family or financial backing, turn existing skills into independent income with voice-first AI guidance, fair pricing, and market connections."
      />

      <section className="py-14">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <img
              src="/images/shg-mentorship.png"
              alt="Women entrepreneurs discussing business notebooks and tablet in a sunlit community center"
              className="h-[360px] w-full rounded-3xl border-4 border-white object-cover shadow-card"
            />
          </div>
          <div className="lg:col-span-6">
            <SampleBadge label="Social-Impact Architecture" />
            <h2 className="mt-3 font-display text-3xl font-bold text-forest-950">
              Why Voice-First Entrepreneurship Matters
            </h2>
            <p className="mt-4 text-base leading-relaxed text-forest-950/80">
              Traditional entrepreneurship portals assume laptops, fluent English, collateral for
              bank loans, and family support to absorb early losses. For a woman supporting her
              household alone, those barriers shut the door before she begins.
            </p>
            <p className="mt-3 text-base leading-relaxed text-forest-950/80">
              SahayaBiz brings together an AI Business Companion, a low-capital Opportunity Explorer,
              a visual Smart Pricing Calculator, Local Demand Signals, Sample Suppliers & Buyer
              Leads, Mentor Connect, and Government Scheme Guidance in one mobile-first platform.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/opportunities" className="btn-primary">
                Explore Opportunities <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/support" className="btn-secondary">
                Support Navigator
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-cream-300/70 bg-cream-100 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold text-forest-950 sm:text-3xl">
            Core Design Principles
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {PILLARS.map((p) => {
              const Icon = p.icon;
              return (
                <div key={p.title} className="card-surface p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-100 text-forest-900">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold text-forest-950">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-forest-950/75">{p.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
