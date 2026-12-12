import React from 'react';
import { Volume2, Square } from 'lucide-react';
import { useVoice } from '../context/VoiceContext';

export default function SpeakButton({ text, id, label = 'Listen', compact = false, className = '' }) {
  const { isSpeaking, speakingId, speak, stopSpeaking } = useVoice();
  const active = isSpeaking && speakingId === id;

  const handleClick = (e) => {
    e.stopPropagation();
    if (active) {
      stopSpeaking();
    } else {
      speak(text, id);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`inline-flex items-center gap-1.5 rounded-full border transition-all ${
        active
          ? 'border-terracotta-600 bg-terracotta-600 text-white'
          : 'border-forest-900/15 bg-cream-100 text-forest-900 hover:bg-cream-200'
      } ${compact ? 'px-2.5 py-1 text-xs font-medium' : 'px-3.5 py-1.5 text-xs font-semibold'} ${className}`}
      aria-label={active ? 'Stop reading aloud' : label}
    >
      {active ? <Square className="h-3.5 w-3.5 fill-current" /> : <Volume2 className="h-3.5 w-3.5" />}
      <span>{active ? 'Stop' : label}</span>
    </button>
  );
}
