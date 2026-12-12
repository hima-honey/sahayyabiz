import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Send,
  Trash2,
  Volume2,
  VolumeX,
  Sparkles,
  ArrowRight,
  Bot,
  User,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import SpeakButton from '../components/SpeakButton';
import VoiceInputButton from '../components/VoiceInputButton';
import { apiRequest, getGuestKey } from '../utils/api';
import { useVoice, VOICE_LANGUAGES } from '../context/VoiceContext';

const STARTER_PROMPTS = [
  'I know tailoring and have ₹3,000 savings. How should I start from home?',
  'How do I price homemade mango pickles so I do not lose money?',
  'What collateral-free loans or schemes help single women start a small unit?',
  'How can I find local customers without spending on ads?',
];

export default function AiCompanionPage() {
  const [searchParams] = useSearchParams();
  const { language, setLanguage, autoSpeakAi, setAutoSpeakAi, speak } = useVoice();

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [interactionId, setInteractionId] = useState(null);
  const [providerLabel, setProviderLabel] = useState('');
  const [error, setError] = useState('');
  const bottomRef = useRef(null);
  const sessionId = getGuestKey();

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const data = await apiRequest(`/api/ai/history?session_id=${encodeURIComponent(sessionId)}`);
        const formatted = [];
        for (const row of data.messages || []) {
          formatted.push({ id: `${row.id}-u`, role: 'user', text: row.user_message });
          formatted.push({
            id: `${row.id}-a`,
            role: 'assistant',
            text: row.assistant_reply,
            actions: row.actions || [],
          });
          if (row.interaction_id) setInteractionId(row.interaction_id);
        }
        setMessages(formatted);
      } catch {
        // start clean
      }
    };
    loadHistory();
  }, [sessionId]);

  useEffect(() => {
    const initialQ = searchParams.get('q');
    if (initialQ) {
      setInput(initialQ);
    }
  }, [searchParams]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const sendMessage = async (textToSend) => {
    const clean = (textToSend ?? input).trim();
    if (!clean || sending) return;
    setError('');
    setInput('');
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: clean }]);
    setSending(true);

    try {
      const data = await apiRequest('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: clean,
          language,
          session_id: sessionId,
          previous_interaction_id: interactionId,
        }),
      });
      if (data.interaction_id) setInteractionId(data.interaction_id);
      setProviderLabel(`${data.provider} (${data.model})`);
      const replyObj = {
        id: `a-${data.id || Date.now()}`,
        role: 'assistant',
        text: data.reply,
        actions: data.actions || [],
      };
      setMessages((prev) => [...prev, replyObj]);
      if (autoSpeakAi) {
        speak(data.reply, replyObj.id);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  const handleClear = async () => {
    try {
      await apiRequest(`/api/ai/history?session_id=${encodeURIComponent(sessionId)}`, {
        method: 'DELETE',
      });
      setMessages([]);
      setInteractionId(null);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Voice-First AI Mentor"
        title="AI Business Companion (Sahaya)"
        description="Tap the microphone to speak in your preferred language, or type below. Sahaya gives calm, low-budget, step-by-step livelihood guidance and reads answers aloud."
        rightContent={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="input-field w-auto text-xs font-semibold"
              aria-label="Conversation language"
            >
              {VOICE_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setAutoSpeakAi(!autoSpeakAi)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${
                autoSpeakAi
                  ? 'border-forest-900 bg-forest-900 text-white'
                  : 'border-cream-300 bg-white text-forest-900'
              }`}
            >
              {autoSpeakAi ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              <span>{autoSpeakAi ? 'Auto-Speak ON' : 'Auto-Speak OFF'}</span>
            </button>
          </div>
        }
      />

      <section className="py-8">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Quick Prompts Sidebar */}
          <aside className="space-y-4 lg:col-span-4">
            <div className="card-surface p-5">
              <div className="flex items-center gap-2 text-forest-900">
                <Sparkles className="h-4 w-4 text-terracotta-600" />
                <h2 className="font-display text-lg font-bold">Tap a Question to Ask</h2>
              </div>
              <div className="mt-4 space-y-2.5">
                {STARTER_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="w-full rounded-xl border border-cream-300 bg-cream-50 p-3 text-left text-xs font-medium leading-relaxed text-forest-950 transition hover:border-forest-800 hover:bg-cream-100"
                  >
                    {q}
                  </button>
                ))}
              </div>
              {providerLabel && (
                <p className="mt-4 text-[11px] text-forest-950/55">
                  Active Engine: <span className="font-semibold">{providerLabel}</span>
                </p>
              )}
            </div>
          </aside>

          {/* Chat Container */}
          <div className="lg:col-span-8">
            <div className="card-surface flex h-[620px] flex-col overflow-hidden">
              <div className="flex items-center justify-between border-b border-cream-200 bg-cream-100/70 px-5 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-900 text-white">
                    <Bot className="h-5 w-5 text-terracotta-500" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-forest-950">Sahaya AI Business Guide</p>
                    <p className="text-[11px] text-forest-950/60">
                      Voice input & spoken replies enabled
                    </p>
                  </div>
                </div>
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-forest-950/65 hover:bg-cream-200"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Clear
                  </button>
                )}
              </div>

              {/* Messages */}
              <div className="flex-1 space-y-4 overflow-y-auto bg-cream-50/50 p-5">
                {messages.length === 0 && (
                  <div className="mx-auto max-w-md py-12 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-100 text-forest-900">
                      <Bot className="h-7 w-7" />
                    </div>
                    <h3 className="mt-4 font-display text-xl font-bold text-forest-950">
                      Namaste! How can we grow your skill today?
                    </h3>
                    <p className="mt-2 text-sm text-forest-950/70">
                      Tap the orange Speak button below or pick one of the starter questions on the
                      left.
                    </p>
                  </div>
                )}

                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {m.role === 'assistant' && (
                      <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-forest-900 text-white">
                        <Bot className="h-4 w-4" />
                      </span>
                    )}
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        m.role === 'user'
                          ? 'bg-forest-900 text-white'
                          : 'border border-cream-300 bg-white text-forest-950 shadow-soft'
                      }`}
                    >
                      <div className="whitespace-pre-line">{m.text}</div>
                      {m.role === 'assistant' && (
                        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-cream-200 pt-2.5">
                          <SpeakButton id={m.id} text={m.text} compact label="Read Aloud" />
                          {(m.actions || []).map((act) => (
                            <Link
                              key={act.route + act.label}
                              to={act.route}
                              className="inline-flex items-center gap-1 rounded-full bg-terracotta-50 px-3 py-1 text-xs font-semibold text-terracotta-700 hover:bg-terracotta-100"
                            >
                              <span>{act.label}</span>
                              <ArrowRight className="h-3 w-3" />
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                    {m.role === 'user' && (
                      <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-terracotta-600 text-white">
                        <User className="h-4 w-4" />
                      </span>
                    )}
                  </div>
                ))}

                {sending && (
                  <div className="flex items-center gap-2 text-xs font-semibold text-forest-800">
                    <span className="h-2.5 w-2.5 animate-ping rounded-full bg-terracotta-600" />
                    <span>Sahaya is preparing practical guidance...</span>
                  </div>
                )}
                <div ref={bottomRef} />
              </div>

              {error && (
                <div className="border-t border-terracotta-500/30 bg-terracotta-50 px-4 py-2 text-xs text-terracotta-700">
                  {error}
                </div>
              )}

              {/* Input Bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage();
                }}
                className="flex flex-wrap items-center gap-2 border-t border-cream-200 bg-white p-3 sm:flex-nowrap"
              >
                <VoiceInputButton
                  label="Speak"
                  onTranscript={(transcript) => {
                    setInput(transcript);
                    sendMessage(transcript);
                  }}
                />
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about business ideas, pricing, raw materials, or loans..."
                  className="input-field flex-1"
                />
                <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  className="btn-primary px-4 py-2.5"
                >
                  <Send className="h-4 w-4" />
                  <span className="hidden sm:inline">Send</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
