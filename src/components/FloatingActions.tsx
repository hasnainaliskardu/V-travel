import { useApp } from '../context/AppContext';
import { buildWhatsAppBookingLink } from '../services/flightProvider';
import { TravelAgentIcon, WhatsAppIcon } from './BrandIcons';

export function FloatingActions() {
  const { setAssistantOpen } = useApp();

  return (
    <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2.5">
      <button
        type="button"
        onClick={() => setAssistantOpen(true)}
        title="Chat with Travel Agent"
        aria-label="Chat with Travel Agent"
        className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-[#0E1F14] text-[#8CC63F] border-2 border-[#8CC63F]/60 shadow-xl hover:bg-[#1B7031] hover:text-white transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
      >
        <TravelAgentIcon className="h-6 w-6" />
      </button>

      <a
        href={buildWhatsAppBookingLink(
          'Assalam-o-Alaikum V Travel & Tours Skardu! I would like to inquire about flights or a Skardu tour package.'
        )}
        target="_blank"
        rel="noopener noreferrer"
        title="Chat on WhatsApp (+92 348 4511415)"
        aria-label="Chat on WhatsApp"
        className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white shadow-xl transition-transform duration-150 hover:-translate-y-0.5"
      >
        <WhatsAppIcon className="h-6 w-6" />
      </a>
    </div>
  );
}
