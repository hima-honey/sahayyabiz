import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, Mail, Phone, MapPin, Mic } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-cream-300 bg-forest-950 text-cream-100">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand & Mission */}
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-800">
                <Sprout className="h-5 w-5 text-terracotta-500" />
              </span>
              <div>
                <span className="font-display text-xl font-bold text-white">SahayaBiz</span>
                <span className="block text-[10px] font-semibold uppercase tracking-widest text-cream-300">
                  Independent Livelihoods
                </span>
              </div>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-cream-200/80">
              An AI-powered, voice-first entrepreneurship platform built for rural and underserved
              women—including single earners without reliable family or financial backing.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-forest-700 bg-forest-900 px-3 py-1.5 text-xs text-cream-100">
              <Mic className="h-3.5 w-3.5 text-terracotta-500" />
              <span>Voice-first & multilingual friendly</span>
            </div>
          </div>

          {/* Core Platform */}
          <div>
            <h3 className="font-display text-base font-semibold text-white">Start & Plan</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-cream-200/80">
              <li><Link to="/" className="hover:text-white">Home</Link></li>
              <li><Link to="/about" className="hover:text-white">About SahayaBiz</Link></li>
              <li><Link to="/opportunities" className="hover:text-white">Explore Business Opportunities</Link></li>
              <li><Link to="/ai-companion" className="hover:text-white">AI Business Companion</Link></li>
              <li><Link to="/planner" className="hover:text-white">Business Planner</Link></li>
              <li><Link to="/pricing" className="hover:text-white">Smart Pricing Calculator</Link></li>
              <li><Link to="/demand" className="hover:text-white">Local Demand Intelligence</Link></li>
            </ul>
          </div>

          {/* Market & Support */}
          <div>
            <h3 className="font-display text-base font-semibold text-white">Ecosystem & Portals</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-cream-200/80">
              <li><Link to="/suppliers" className="hover:text-white">Supplier Discovery</Link></li>
              <li><Link to="/customers" className="hover:text-white">Customer Connect</Link></li>
              <li><Link to="/mentors" className="hover:text-white">Mentor Connect</Link></li>
              <li><Link to="/support" className="hover:text-white">Business Support Navigator</Link></li>
              <li><Link to="/auth" className="hover:text-white">Login & Registration</Link></li>
              <li><Link to="/dashboard" className="hover:text-white">User Dashboard</Link></li>
              <li><Link to="/admin" className="hover:text-white">Admin Dashboard</Link></li>
            </ul>
          </div>

          {/* Contact & Transparency */}
          <div>
            <h3 className="font-display text-base font-semibold text-white">Contact & Helpdesk</h3>
            <ul className="mt-4 space-y-3 text-sm text-cream-200/80">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-terracotta-500" />
                <span>hello@sahayabiz.example</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-terracotta-500" />
                <span>Toll-Free Voice Desk (Demo): +91 1800-000-2424</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-terracotta-500" />
                <span>Social Impact Livelihood Initiative, India</span>
              </li>
            </ul>
            <div className="mt-5 rounded-xl border border-forest-800 bg-forest-900/70 p-3 text-xs leading-relaxed text-cream-200/75">
              <strong>Sample Data Notice:</strong> Pre-loaded stories, testimonials, supplier listings,
              buyer leads, and mentor profiles are clearly labelled illustrative samples.
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-forest-800 pt-6 text-xs text-cream-300/75 sm:flex-row">
          <p>© {new Date().getFullYear()} SahayaBiz. Built with dignity, voice accessibility, and transparency.</p>
          <p>React • Python Flask • MongoDB • Voice STT/TTS</p>
        </div>
      </div>
    </footer>
  );
}
