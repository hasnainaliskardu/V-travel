import React, { useRef, useState } from 'react';
import { Loader2, Send, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { buildWhatsAppBookingLink } from '../services/flightProvider';
import { TravelAgentIcon, WhatsAppIcon } from './BrandIcons';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isError?: boolean;
}

const SUGGESTED_PROMPTS = [
  'Best months to visit Deosai & Skardu?',
  'Tips for Islamabad to Skardu flight delays?',
  'Plan a 5-day family Skardu itinerary',
];

export function TravelAssistantDrawer() {
  const { assistantOpen, setAssistantOpen, currency, language, openBookingModal } = useApp();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Assalam-o-Alaikum! I am the V Travel & Tours Skardu travel desk assistant. Ask about Islamabad–Skardu flights, weather buffer tips, Deosai & Shigar itineraries, or request a reservation.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  if (!assistantOpen) return null;

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          currency,
          language,
          history: nextMessages
            .filter((m) => !m.isError)
            .slice(-6)
            .map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const ct = res.headers.get('content-type') || '';
      const data = ct.includes('application/json')
        ? ((await res.json()) as { reply?: string; error?: string })
        : null;
      if (!res.ok || !data?.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'assistant',
            text:
              data?.error ||
              'The AI assistant API is not connected on this deployment yet. You can submit a Booking Request or message our Skardu desk directly on WhatsApp (+92 348 4511415).',
            isError: true,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: data.reply!,
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: 'Network error reaching the travel assistant. Please try again or reach us on WhatsApp (+92 348 4511415).',
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => {
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
      }, 60);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <aside
      aria-label="Travel & Ticketing Assistant"
      className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white border-l border-[#E2EAE3] shadow-2xl flex flex-col"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 bg-[#0E1F14] text-white">
        <div className="flex items-center gap-3">
          <span className="h-10 w-10 rounded-full bg-[#8CC63F] text-[#0E1F14] flex items-center justify-center shrink-0">
            <TravelAgentIcon className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-base font-bold">V Travel Desk Assistant</h2>
            <p className="text-xs text-white/70">Routes · Skardu Weather Advice · Reservations</p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Close travel assistant"
          onClick={() => setAssistantOpen(false)}
          className="h-9 w-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F7F9F7]">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                m.role === 'user'
                  ? 'bg-[#1B7031] text-white'
                  : m.isError
                    ? 'bg-amber-50 border border-amber-200 text-amber-950'
                    : 'bg-white border border-[#E2EAE3] text-[#0E1F14]'
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="inline-flex items-center gap-2 rounded-2xl bg-white border border-[#E2EAE3] px-4 py-2.5 text-xs text-[#4A5D50]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#1B7031]" />
              Checking Skardu travel guidance...
            </div>
          </div>
        )}
      </div>

      {/* Quick Prompts & Action Bar */}
      <div className="border-t border-[#E2EAE3] bg-white p-4 space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {SUGGESTED_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => void sendMessage(q)}
              className="px-3 py-1.5 rounded-full bg-[#F3F6F3] hover:bg-[#E9F5D8] text-xs font-medium text-[#1E3325] transition-colors cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about flights, dates, or Skardu tours..."
            className="flex-1 min-w-0 rounded-full border border-[#D4DFD5] px-4 py-2.5 text-sm text-[#0E1F14] focus:outline-none focus:ring-2 focus:ring-[#1B7031]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send message"
            className="h-10 w-10 rounded-full bg-[#1B7031] hover:bg-[#124C21] disabled:opacity-50 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>

        <div className="flex items-center justify-between gap-2 pt-1 text-xs">
          <button
            type="button"
            onClick={() => {
              setAssistantOpen(false);
              openBookingModal();
            }}
            className="font-semibold text-[#1B7031] hover:underline cursor-pointer"
          >
            Open Booking Request Form →
          </button>
          <a
            href={buildWhatsAppBookingLink('Assalam-o-Alaikum V Travel & Tours Skardu, I need help planning a trip.')}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-[#0E1F14] hover:text-[#1B7031]"
          >
            <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
            WhatsApp Desk
          </a>
        </div>
      </div>
    </aside>
  );
}
