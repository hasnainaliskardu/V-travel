import { Bell, Bot, MessageCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { buildWhatsAppBookingLink } from '../services/flightProvider';

export function FloatingActions() {
  const { setAssistantOpen, setAlertsOpen, unreadAlerts, markAlertsRead } = useApp();

  return (
    <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2">
      <button
        type="button"
        onClick={() => {
          markAlertsRead();
          setAlertsOpen(true);
        }}
        aria-label="Open flight status notifications"
        className="relative inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-white text-[#0E1F14] border border-[#D4DFD5] shadow-lg hover:bg-[#F3F6F3] text-xs font-semibold transition-colors cursor-pointer"
      >
        <Bell className="h-4 w-4 text-[#1B7031]" />
        <span className="hidden sm:inline">Flight Alerts</span>
        {unreadAlerts > 0 && (
          <span className="font-mono-tabular text-[11px] font-bold text-[#1B7031]">
            ({unreadAlerts})
          </span>
        )}
      </button>

      <button
        type="button"
        onClick={() => setAssistantOpen(true)}
        aria-label="Open AI travel assistant"
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#0E1F14] text-white shadow-lg hover:bg-[#1B7031] text-xs font-semibold transition-colors cursor-pointer"
      >
        <Bot className="h-4 w-4 text-[#8CC63F]" />
        <span className="hidden sm:inline">Travel AI</span>
      </button>

      <a
        href={buildWhatsAppBookingLink(
          'Assalam-o-Alaikum V Travel & Tours Skardu! I would like to inquire about flights or a Skardu tour package.'
        )}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1B7031] hover:bg-[#124C21] text-white shadow-lg text-xs font-semibold transition-colors"
      >
        <MessageCircle className="h-4 w-4" />
        <span>WhatsApp</span>
      </a>
    </div>
  );
}
