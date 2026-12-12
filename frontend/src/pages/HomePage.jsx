import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Mic,
  Calculator,
  Compass,
  TrendingUp,
  Store,
  Users,
  Handshake,
  Landmark,
  FileText,
  Sparkles,
  CheckCircle2,
  Quote,
} from 'lucide-react';
import SampleBadge from '../components/SampleBadge';
import SpeakButton from '../components/SpeakButton';

const KEY_FEATURES = [
  {
    title: 'AI Business Companion',
    desc: 'Speak in everyday language to brainstorm ideas, solve daily shop challenges, and hear calm step-by-step guidance.',
    icon: Mic,
    to: '/ai-companion',
    badge: 'Voice-First',
  },
  {
    title: 'Explore Opportunities',
    desc: 'Browse low-capital, home-friendly micro-businesses tailored to skills like stitching, food, crafts, and agri-allied work.',
    icon: Compass,
    to: '/opportunities',
  },
  {
    title: 'Business Planner',
    desc: 'Turn your skill and small savings into a 1-page action roadmap with equipment checklists and breakeven estimates.',
    icon: FileText,
    to: '/planner',
  },
  {
    title: 'Smart Pricing Calculator',
    desc: 'Factor raw materials, packaging, transport, and your own labour hours so you never underprice your hard work.',
    icon: Calculator,
    to: '/pricing',
  },
  {
    title: 'Local Demand Intelligence',
    desc: 'Spot what nearby hostels, schools, markets, and festive buyers actually want before spending scarce cash.',
    icon: TrendingUp,
    to: '/demand',
  },
  {
    title: 'Supplier Discovery',
    desc: 'Compare sample wholesale raw-material sources, minimum order quantities, and group-buying options.',
    icon: Store,
    to: '/suppliers',
  },
  {
    title: 'Customer Connect',
    desc: 'List your products and respond to nearby institutional and retail buyer leads without expensive middlemen.',
    icon: Handshake,
    to: '/customers',
  },
  {
    title: 'Mentor & Support Navigator',
    desc: 'Book coaches and check collateral-free government schemes like PM Mudra, DAY-NRLM SHG funds, and PMFME.',
    icon: Landmark,
    to: '/support',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Share Your Skill by Voice or Text',
    desc: 'Tell Sahaya what you already know—like tailoring, cooking, henna, or crafts—and how much savings you can safely start with.',
  },
  {
    step: '02',
    title: 'Pick a Low-Risk Micro-Business',
    desc: 'Compare startup costs, monthly earning estimates, and local demand signals before buying any equipment.',
  },
  {
    step: '03',
    title: 'Price Fairly & Build a 1-Page Plan',
    desc: 'Use the Smart Pricing Calculator and Business Planner to protect your profit margin and prepare for schemes or SHG loans.',
  },
  {
    step: '04',
    title: 'Connect With Suppliers, Buyers & Mentors',
    desc: 'Source affordable materials, showcase your goods to local buyers, and get practical guidance whenever you feel stuck.',
  },
];

const SAMPLE_STORIES = [
  {
    name: 'Lakshmi M. (Sample Profile)',
    location: 'Warangal Cluster, Telangana',
    business: 'Homemade Mango & Gongura Pickles',
    image: '/images/food-enterprise.png',
    quote:
      'Sample scenario: Starting with ₹3,200 for glass jars and spices, she used the pricing calculator to price 250g jars properly instead of guessing and supplied two nearby ladies’ hostels.',
    metric: 'Illustrative Monthly Net: ₹11,500',
  },
  {
    name: 'Rekha & Sunita (Sample Collective)',
    location: 'Erode Belt, Tamil Nadu',
    business: 'Home Blouse & School Uniform Tailoring',
    image: '/images/tailoring-studio.png',
    quote:
      'Sample scenario: Combining two home sewing machines, they created a clear rate card and took steady alteration and uniform contracts from a neighborhood school.',
    metric: 'Illustrative Monthly Net: ₹15,800',
  },
  {
    name: 'Savitri K. (Sample SHG Member)',
    location: 'Satara District, Maharashtra',
    business: 'Roasted Millet Snacks & SHG Peer Group',
    image: '/images/shg-mentorship.png',
    quote:
      'Sample scenario: With mentor guidance and a 1-page plan, she accessed a collateral-free SHG revolving fund and launched low-sugar ragi laddus for school tiffins.',
    metric: 'Illustrative Monthly Net: ₹13,200',
  },
];

const SAMPLE_TESTIMONIALS = [
  {
    author: 'Sample Beneficiary Voice — Kavita S.',
    role: 'Home Tailor (Illustrative Sample)',
    text: 'Being able to tap the microphone and hear the cost breakdown aloud helped me stop undercharging for blouse stitching and keep separate savings.',
  },
  {
    author: 'Sample SHG Mentor — Meera R.',
    role: 'Community Livelihood Volunteer (Illustrative Sample)',
    text: 'Women who do not have family financial support need safe, jargon-free first steps. SahayaBiz turns a 15-minute voice chat into an actionable plan.',
  },
  {
    author: 'Sample User — Anjali D.',
    role: 'Spice & Papad Micro-Enterprise (Illustrative Sample)',
    text: 'The Support Navigator showed me exactly which KYC documents to keep ready for Mudra Shishu and Basic FSSAI without paying middlemen.',
  },
];

export default function HomePage() {
  const heroNarration =
    'Welcome to SahayaBiz. Your Skills. Your Business. Your Growth. SahayaBiz is an AI-powered, voice-first entrepreneurship platform built to help rural and underserved women turn their skills into steady, independent income.';

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-cream-50 via-cream-100 to-forest-50 py-14 sm:py-20 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <div className="mb-5 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-forest-800/20 bg-white px-3.5 py-1.5 text-xs font-semibold text-forest-900 shadow-soft">
                <Sparkles className="h-3.5 w-3.5 text-terracotta-600" />
                AI-Powered & Voice-First Livelihood Platform
              </span>
              <SpeakButton id="hero-welcome" text={heroNarration} label="Listen in Your Voice" />
            </div>

            <h1 className="font-display text-4xl font-bold tracking-tight text-forest-950 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.1]">
              Your Skills. Your Business.{' '}
              <span className="text-terracotta-600">Your Growth.</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-forest-950/80 sm:text-lg">
              SahayaBiz empowers rural and underserved women—including single women and earners
              without reliable family or financial support—to launch dignified micro-businesses
              with voice guidance, fair pricing tools, local demand insights, and trusted mentors.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link to="/auth" className="btn-primary px-6 py-3.5 text-base">
                <span>Get Started</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#key-features" className="btn-secondary px-6 py-3.5 text-base">
                Explore Features
              </a>
              <Link
                to="/ai-companion"
                className="inline-flex items-center gap-2 rounded-xl border border-terracotta-600/30 bg-terracotta-50 px-5 py-3.5 text-sm font-semibold text-terracotta-700 hover:bg-terracotta-100"
              >
                <Mic className="h-4 w-4" />
                <span>Talk to Sahaya AI</span>
              </Link>
            </div>

            <div className="mt-9 grid grid-cols-2 gap-4 border-t border-cream-300/80 pt-6 sm:grid-cols-3">
              <div>
                <p className="font-display text-2xl font-bold text-forest-900">Voice-First</p>
                <p className="mt-0.5 text-xs text-forest-950/70">Speak & listen across 6 Indian languages</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-forest-900">₹1,200+</p>
                <p className="mt-0.5 text-xs text-forest-950/70">Low-capital micro-enterprise pathways</p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="font-display text-2xl font-bold text-forest-900">14 Modules</p>
                <p className="mt-0.5 text-xs text-forest-950/70">Planning, pricing, buyers & schemes</p>
              </div>
            </div>
          </div>

          <div className="relative lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border-4 border-white bg-cream-200 shadow-2xl">
              <img
                src="/images/hero-entrepreneur.png"
                alt="Confident Indian woman artisan smiling in her sunlit handloom workshop with a smartphone"
                className="h-[420px] w-full object-cover sm:h-[480px]"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest-950/90 via-forest-950/50 to-transparent p-6 text-white">
                <span className="inline-block rounded-full bg-terracotta-600 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
                  Built for Independent Women
                </span>
                <p className="mt-2 text-sm font-medium text-cream-100">
                  “Start from your existing skill, price every unit safely, and keep full control of your earnings.”
                </p>
              </div>
            </div>

            <div className="animate-float-slow absolute -bottom-5 -left-4 hidden rounded-2xl border border-cream-300 bg-white p-4 shadow-xl sm:block">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-100 text-forest-900">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-forest-950">Smart Pricing Protected</p>
                  <p className="text-[11px] text-forest-950/65">Includes labour + packaging margin</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Key Platform Features */}
      <section id="key-features" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-terracotta-700">
              Complete Livelihood Toolkit
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
              Everything You Need to Turn Skills into Steady Income
            </h2>
            <p className="mt-3 text-base text-forest-950/75">
              Every tool inside SahayaBiz works seamlessly together—no complex spreadsheets or
              business jargon required.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {KEY_FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <Link
                  key={feat.title}
                  to={feat.to}
                  className="card-surface group flex flex-col justify-between p-6"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-100 text-forest-900 transition-colors group-hover:bg-forest-900 group-hover:text-white">
                        <Icon className="h-6 w-6" />
                      </span>
                      {feat.badge && (
                        <span className="rounded-full bg-terracotta-100 px-2.5 py-0.5 text-[11px] font-bold text-terracotta-700">
                          {feat.badge}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-5 font-display text-lg font-bold text-forest-950">
                      {feat.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-forest-950/70">{feat.desc}</p>
                  </div>
                  <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-forest-900 group-hover:text-terracotta-700">
                    <span>Open Tool</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* How SahayaBiz Works */}
      <section className="border-y border-cream-300/70 bg-cream-100 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-widest text-forest-800">
                Simple 4-Step Journey
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
                How SahayaBiz Works
              </h2>
            </div>
            <SpeakButton
              id="how-it-works-audio"
              text={HOW_IT_WORKS.map((s) => `Step ${s.step}: ${s.title}. ${s.desc}`).join(' ')}
              label="Listen to Steps"
            />
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="relative rounded-2xl border border-cream-300 bg-white p-6 shadow-soft"
              >
                <span className="font-display text-3xl font-bold text-terracotta-600/80">
                  {item.step}
                </span>
                <h3 className="mt-3 font-display text-lg font-bold text-forest-950">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-forest-950/75">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sample Success Stories */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <SampleBadge label="Sample Success Stories — Illustrative Scenarios" />
              <h2 className="mt-3 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
                How Women Micro-Enterprises Grow with SahayaBiz
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-forest-950/75">
                The profiles below are clearly labelled illustrative examples showing realistic
                income pathways—not claimed real-world beneficiaries.
              </p>
            </div>
            <Link to="/opportunities" className="btn-secondary shrink-0">
              Explore Business Models
            </Link>
          </div>

          <div className="mt-10 grid gap-7 md:grid-cols-3">
            {SAMPLE_STORIES.map((story) => (
              <article key={story.name} className="card-surface overflow-hidden flex flex-col">
                <div className="relative h-56 overflow-hidden bg-cream-200">
                  <img
                    src={story.image}
                    alt={story.business}
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                  <div className="absolute left-3 top-3">
                    <SampleBadge label="Sample Story" className="bg-white/95" />
                  </div>
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-terracotta-700">
                      {story.location}
                    </p>
                    <h3 className="mt-1 font-display text-xl font-bold text-forest-950">
                      {story.name}
                    </h3>
                    <p className="text-sm font-semibold text-forest-800">{story.business}</p>
                    <p className="mt-3 text-sm leading-relaxed text-forest-950/75">{story.quote}</p>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-cream-200 pt-4">
                    <span className="text-xs font-bold text-forest-900">{story.metric}</span>
                    <SpeakButton id={`story-${story.name}`} text={`${story.name}. ${story.quote}`} compact />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Sample Testimonials */}
      <section className="border-t border-cream-300/70 bg-forest-900 py-16 text-cream-50 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center rounded-full border border-cream-200/30 bg-forest-800 px-3 py-1 text-xs font-semibold text-cream-100">
                Sample Testimonials — Illustrative Content Only
              </span>
              <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
                Designed Around Real Grassroots Needs
              </h2>
            </div>
            <Link to="/mentors" className="btn-accent">
              Meet Sample Mentors
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {SAMPLE_TESTIMONIALS.map((t) => (
              <div
                key={t.author}
                className="rounded-2xl border border-forest-700 bg-forest-950/60 p-6"
              >
                <Quote className="h-7 w-7 text-terracotta-500" />
                <p className="mt-4 text-sm leading-relaxed text-cream-100/90">“{t.text}”</p>
                <div className="mt-5 border-t border-forest-800 pt-4">
                  <p className="text-sm font-bold text-white">{t.author}</p>
                  <p className="text-xs text-cream-300/80">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-cream-300 bg-gradient-to-r from-cream-100 via-cream-50 to-terracotta-50 p-8 shadow-card sm:p-12">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-xl">
                <h2 className="font-display text-2xl font-bold text-forest-950 sm:text-3xl">
                  Ready to Build Your Independent Business Plan?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-forest-950/75 sm:text-base">
                  Start immediately with our AI Business Companion or sign in with one click using
                  the demo entrepreneur profile.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link to="/ai-companion" className="btn-accent">
                  <Mic className="h-4 w-4" />
                  <span>Start Voice Chat</span>
                </Link>
                <Link to="/planner" className="btn-primary">
                  <span>Open Business Planner</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
