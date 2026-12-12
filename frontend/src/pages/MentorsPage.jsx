import React, { useEffect, useState } from 'react';
import { CalendarClock, MessageSquare, Languages, Send } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import SampleBadge from '../components/SampleBadge';
import SpeakButton from '../components/SpeakButton';
import VoiceInputButton from '../components/VoiceInputButton';
import Modal from '../components/Modal';
import { apiRequest, getGuestKey } from '../utils/api';

export default function MentorsPage() {
  const [mentors, setMentors] = useState([]);
  const [domain, setDomain] = useState('All');
  const [language, setLanguage] = useState('All');
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [question, setQuestion] = useState('');
  const [preferredSlot, setPreferredSlot] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const loadMentors = async () => {
    try {
      const params = new URLSearchParams();
      if (domain !== 'All') params.set('domain', domain);
      if (language !== 'All') params.set('language', language);
      const data = await apiRequest(`/api/mentors?${params.toString()}`);
      setMentors(data.mentors || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadMentors();
  }, [domain, language]);

  const handleBook = async (e) => {
    e.preventDefault();
    if (!selectedMentor) return;
    try {
      await apiRequest('/api/mentors/book', {
        method: 'POST',
        body: JSON.stringify({
          guest_key: getGuestKey(),
          mentor_id: selectedMentor.id,
          mentor_name: selectedMentor.name,
          preferred_slot: preferredSlot || selectedMentor.availability,
          question,
        }),
      });
      setStatusMsg(`Mentorship request booked with ${selectedMentor.name}! View it in your Dashboard.`);
      setSelectedMentor(null);
      setQuestion('');
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Human Guidance"
        sampleLabel="Sample Mentor Profiles"
        title="Mentor Connect"
        description="When software isn’t enough, connect with volunteer enterprise coaches, FSSAI helpers, and SHG finance mentors who speak your language."
        speakText="Mentor Connect lets you filter sample business coaches by expertise and spoken language, and book a voice or chat guidance session."
      />

      <section className="py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="card-surface flex flex-wrap items-end gap-4 p-5">
            <div className="min-w-[200px] flex-1">
              <label className="block text-xs font-semibold uppercase text-forest-900/70">
                Expertise Domain
              </label>
              <select
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="input-field mt-1.5"
              >
                {[
                  'All',
                  'Food & Spices',
                  'Apparel & Stitching',
                  'Finance & Schemes',
                  'Agri & Allied',
                  'Digital & Marketing',
                  'Crafts & Eco-Packaging',
                ].map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div className="min-w-[200px] flex-1">
              <label className="block text-xs font-semibold uppercase text-forest-900/70">
                Language Spoken
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="input-field mt-1.5"
              >
                {['All', 'English', 'Hindi', 'Telugu', 'Tamil', 'Marathi', 'Bengali', 'Gujarati'].map(
                  (l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>

          {statusMsg && (
            <div className="mt-4 rounded-xl border border-forest-800/30 bg-forest-50 px-4 py-3 text-sm font-medium text-forest-900">
              {statusMsg}
            </div>
          )}

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {mentors.map((m) => (
              <article key={m.id} className="card-surface flex flex-col justify-between p-6">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <SampleBadge label="Sample Mentor" />
                    <span className="text-xs font-bold text-forest-800">
                      {m.experience_years} yrs exp
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-xl font-bold text-forest-950">{m.name}</h3>
                  <p className="text-xs font-semibold text-terracotta-700">{m.role}</p>
                  <p className="mt-3 text-sm leading-relaxed text-forest-950/75">{m.bio}</p>

                  <div className="mt-4 space-y-2 rounded-xl bg-cream-100 p-3.5 text-xs">
                    <p className="flex items-center gap-1.5 font-medium text-forest-950">
                      <Languages className="h-3.5 w-3.5 text-forest-800" />
                      {(m.languages || []).join(', ')}
                    </p>
                    <p className="flex items-center gap-1.5 font-medium text-forest-950">
                      <CalendarClock className="h-3.5 w-3.5 text-terracotta-700" />
                      {m.availability}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {(m.topics || []).map((t) => (
                      <span
                        key={t}
                        className="rounded-full border border-cream-300 bg-cream-50 px-2.5 py-0.5 text-[11px] font-medium text-forest-950"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-cream-200 pt-4">
                  <SpeakButton
                    id={`mentor-${m.id}`}
                    text={`${m.name}, ${m.role}. Speaks ${(m.languages || []).join(', ')}. ${m.bio}`}
                    compact
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedMentor(m);
                      setPreferredSlot(m.availability);
                    }}
                    className="btn-primary py-2 px-3.5 text-xs"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>Request Session</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Modal
        open={Boolean(selectedMentor)}
        onClose={() => setSelectedMentor(null)}
        title={`Book Session: ${selectedMentor?.name || ''}`}
      >
        <form onSubmit={handleBook} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-forest-900/70">
              Preferred Time Slot
            </label>
            <input
              type="text"
              value={preferredSlot}
              onChange={(e) => setPreferredSlot(e.target.value)}
              className="input-field mt-1"
            />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold uppercase text-forest-900/70">
                Your Question or Business Goal *
              </label>
              <VoiceInputButton
                compact
                label="Speak"
                onTranscript={(t) => setQuestion((q) => (q ? `${q} ${t}` : t))}
              />
            </div>
            <textarea
              rows={4}
              required
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Speak or type what help you need (e.g., FSSAI steps, pricing help, or finding buyers)"
              className="input-field mt-1.5"
            />
          </div>
          <button type="submit" className="btn-primary w-full">
            <Send className="h-4 w-4" /> Submit Booking Request
          </button>
        </form>
      </Modal>
    </div>
  );
}
