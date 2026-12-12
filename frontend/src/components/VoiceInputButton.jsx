import React, { useState } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { useVoice } from '../context/VoiceContext';

export default function VoiceInputButton({ onTranscript, label = 'Speak', compact = false, className = '' }) {
  const { startListening } = useVoice();
  const [listening, setListening] = useState(false);

  const handleMic = () => {
    if (listening) return;
    setListening(true);
    const rec = startListening({
      onResult: (text) => {
        setListening(false);
        if (onTranscript && text) onTranscript(text);
      },
      onError: () => setListening(false),
    });
    if (!rec) {
      setListening(false);
    } else {
      const origEnd = rec.onend;
      rec.onend = () => {
        setListening(false);
        if (origEnd) origEnd();
      };
    }
  };

  return (
    <button
      type="button"
      onClick={handleMic}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl font-semibold transition-all ${
        listening
          ? 'animate-pulse-ring bg-terracotta-600 text-white'
          : 'border border-terracotta-600/30 bg-terracotta-50 text-terracotta-700 hover:bg-terracotta-100'
      } ${compact ? 'px-3 py-2 text-xs' : 'px-4 py-2.5 text-sm'} ${className}`}
      aria-label={listening ? 'Listening...' : label}
    >
      {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
      <span>{listening ? 'Listening...' : label}</span>
    </button>
  );
}
