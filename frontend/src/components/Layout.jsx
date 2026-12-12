import React from 'react';
import { Link } from 'react-router-dom';
import { Mic, MessageSquareHeart, Volume2, Square } from 'lucide-react';
import Navbar from './Navbar';
import Footer from './Footer';
import { useVoice } from '../context/VoiceContext';

export default function Layout({ children }) {
  const { voiceToast, isListeningCommand, handleGlobalVoiceCommand, isSpeaking, stopSpeaking } =
    useVoice();

  return (
    <div className="flex min-h-screen flex-col bg-cream-50 text-forest-950">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />

      {/* Voice Toast Feedback */}
      {voiceToast && (
        <div className="fixed bottom-24 right-4 z-50 max-w-xs rounded-2xl border border-forest-800 bg-forest-950 px-4 py-3 text-xs font-medium text-white shadow-2xl sm:right-6">
          {voiceToast}
        </div>
      )}

      {/* Floating Voice-First Quick Bar */}
      <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2 sm:bottom-6 sm:right-6">
        {isSpeaking && (
          <button
            type="button"
            onClick={stopSpeaking}
            className="inline-flex items-center gap-1.5 rounded-full bg-forest-900 px-3.5 py-2.5 text-xs font-semibold text-white shadow-xl hover:bg-forest-800"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
            <span>Stop Voice</span>
          </button>
        )}
        <button
          type="button"
          onClick={handleGlobalVoiceCommand}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-3 text-xs font-bold shadow-xl transition-all ${
            isListeningCommand
              ? 'animate-pulse-ring bg-terracotta-600 text-white'
              : 'bg-terracotta-600 text-white hover:bg-terracotta-700'
          }`}
          title="Say a page name (e.g. 'Open pricing') or ask Sahaya anything"
        >
          <Mic className="h-4 w-4" />
          <span className="hidden sm:inline">
            {isListeningCommand ? 'Listening...' : 'Speak to Sahaya'}
          </span>
        </button>
        <Link
          to="/ai-companion"
          className="inline-flex items-center gap-1.5 rounded-full border border-forest-900/15 bg-white px-3.5 py-3 text-xs font-bold text-forest-900 shadow-xl hover:bg-cream-100"
          title="Open AI Business Companion"
        >
          <MessageSquareHeart className="h-4 w-4 text-forest-800" />
          <span className="hidden md:inline">AI Guide</span>
        </Link>
      </div>
    </div>
  );
}
