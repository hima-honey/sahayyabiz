import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const VoiceContext = createContext(null);

export const VOICE_LANGUAGES = [
  { code: 'en-IN', label: 'English (India)' },
  { code: 'hi-IN', label: 'हिन्दी (Hindi)' },
  { code: 'te-IN', label: 'తెలుగు (Telugu)' },
  { code: 'ta-IN', label: 'தமிழ் (Tamil)' },
  { code: 'mr-IN', label: 'मराठी (Marathi)' },
  { code: 'bn-IN', label: 'বাংলা (Bengali)' },
];

export function VoiceProvider({ children }) {
  const navigate = useNavigate();
  const [language, setLanguage] = useState('en-IN');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingId, setSpeakingId] = useState(null);
  const [autoSpeakAi, setAutoSpeakAi] = useState(true);
  const [speechRate, setSpeechRate] = useState(0.96);
  const [isListeningCommand, setIsListeningCommand] = useState(false);
  const [lastTranscript, setLastTranscript] = useState('');
  const [voiceToast, setVoiceToast] = useState('');
  const recognitionRef = useRef(null);

  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const sttSupported =
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  useEffect(() => {
    return () => {
      if (ttsSupported) window.speechSynthesis.cancel();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
    };
  }, [ttsSupported]);

  const showToast = (msg) => {
    setVoiceToast(msg);
    setTimeout(() => {
      setVoiceToast((prev) => (prev === msg ? '' : prev));
    }, 4000);
  };

  const stopSpeaking = () => {
    if (ttsSupported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setSpeakingId(null);
  };

  const speak = (text, id = 'global') => {
    if (!text) return;
    if (!ttsSupported) {
      showToast('Text-to-Speech is not supported in this browser.');
      return;
    }
    window.speechSynthesis.cancel();
    const cleaned = text.replace(/[•*#`]/g, ' ').replace(/\s+/g, ' ').trim();
    const utter = new SpeechSynthesisUtterance(cleaned);
    utter.lang = language;
    utter.rate = speechRate;

    const voices = window.speechSynthesis.getVoices();
    const matched =
      voices.find((v) => v.lang.toLowerCase() === language.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(language.split('-')[0]));
    if (matched) utter.voice = matched;

    utter.onstart = () => {
      setIsSpeaking(true);
      setSpeakingId(id);
    };
    utter.onend = () => {
      setIsSpeaking(false);
      setSpeakingId(null);
    };
    utter.onerror = () => {
      setIsSpeaking(false);
      setSpeakingId(null);
    };

    window.speechSynthesis.speak(utter);
  };

  const startListening = ({ onResult, onError } = {}) => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      const msg = 'Speech-to-Text works best in Chrome, Edge, or Safari. Please type your input.';
      showToast(msg);
      if (onError) onError(msg);
      return null;
    }

    const rec = new SpeechRec();
    rec.lang = language;
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      setLastTranscript(transcript);
      if (onResult) onResult(transcript);
    };
    rec.onerror = (event) => {
      const msg =
        event.error === 'not-allowed'
          ? 'Microphone access was blocked. Allow microphone permission in your browser to speak.'
          : 'Could not hear clearly. Please tap the mic and try again.';
      showToast(msg);
      if (onError) onError(msg);
    };
    rec.onend = () => {
      setIsListeningCommand(false);
    };

    recognitionRef.current = rec;
    rec.start();
    return rec;
  };

  const handleGlobalVoiceCommand = () => {
    if (isListeningCommand && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListeningCommand(false);
      return;
    }
    setIsListeningCommand(true);
    startListening({
      onResult: (transcript) => {
        const lower = transcript.toLowerCase();
        showToast(`Heard: "${transcript}"`);
        const routes = [
          { keys: ['home', 'start', 'main'], path: '/' },
          { keys: ['about', 'mission'], path: '/about' },
          { keys: ['opportunit', 'ideas', 'business idea'], path: '/opportunities' },
          { keys: ['companion', 'ai', 'sahaya', 'ask', 'chat'], path: '/ai-companion' },
          { keys: ['plan', 'planner'], path: '/planner' },
          { keys: ['price', 'pricing', 'calculator', 'cost'], path: '/pricing' },
          { keys: ['demand', 'market'], path: '/demand' },
          { keys: ['supplier', 'raw material'], path: '/suppliers' },
          { keys: ['customer', 'buyer', 'sell'], path: '/customers' },
          { keys: ['mentor', 'coach'], path: '/mentors' },
          { keys: ['support', 'scheme', 'loan', 'mudra', 'grant'], path: '/support' },
          { keys: ['login', 'register', 'sign in'], path: '/auth' },
          { keys: ['dashboard', 'my account'], path: '/dashboard' },
          { keys: ['admin'], path: '/admin' },
        ];
        const hit = routes.find((r) => r.keys.some((k) => lower.includes(k)));
        if (hit) {
          navigate(hit.path);
          speak(`Opening ${hit.path === '/' ? 'Home' : hit.path.replace('/', '').replace('-', ' ')}`);
        } else {
          navigate(`/ai-companion?q=${encodeURIComponent(transcript)}`);
        }
      },
      onError: () => setIsListeningCommand(false),
    });
  };

  return (
    <VoiceContext.Provider
      value={{
        language,
        setLanguage,
        isSpeaking,
        speakingId,
        autoSpeakAi,
        setAutoSpeakAi,
        speechRate,
        setSpeechRate,
        ttsSupported,
        sttSupported,
        speak,
        stopSpeaking,
        startListening,
        isListeningCommand,
        handleGlobalVoiceCommand,
        lastTranscript,
        voiceToast,
        showToast,
      }}
    >
      {children}
    </VoiceContext.Provider>
  );
}

export function useVoice() {
  const ctx = useContext(VoiceContext);
  if (!ctx) throw new Error('useVoice must be used inside VoiceProvider');
  return ctx;
}
