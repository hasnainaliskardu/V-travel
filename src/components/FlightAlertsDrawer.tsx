import React, { useState } from 'react';
import { AlertTriangle, Bell, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { subscribeFlightAlerts } from '../services/flightProvider';

export function FlightAlertsDrawer() {
  const { alertsOpen, setAlertsOpen, notifications } = useApp();
  const [route, setRoute] = useState('ISB ↔ KDU');
  const [channel, setChannel] = useState<'whatsapp' | 'email'>('whatsapp');
  const [contact, setContact] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  if (!alertsOpen) return null;

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setSubmitting(true);
    try {
      await subscribeFlightAlerts({ route, contact, channel });
      setStatusMsg({ type: 'ok', text: `Alerts activated for ${route}.` });
      setContact('');
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to register alert.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <aside
      aria-label="Flight Status Notifications"
      className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white border-l border-[#E2EAE3] shadow-2xl flex flex-col"
    >
      <div className="flex items-center justify-between px-5 py-4 bg-[#0E1F14] text-white">
        <div className="flex items-center gap-3">
          <span className="h-10 w-10 rounded-full bg-[#8CC63F] text-[#0E1F14] flex items-center justify-center shrink-0">
            <Bell className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-base font-bold">Live Route &amp; Status Alerts</h2>
            <p className="text-xs text-white/70">Skardu (KDU) Weather &amp; Desk Updates</p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Close notifications drawer"
          onClick={() => setAlertsOpen(false)}
          className="h-9 w-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Live Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F7F9F7]">
        {notifications.map((n) => (
          <div
            key={n.id}
            className="rounded-2xl bg-white border border-[#E2EAE3] p-4 space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2 text-xs text-[#4A5D50]">
              <span className="font-mono-tabular font-semibold text-[#1B7031]">{n.route}</span>
              <span>
                {new Date(n.timestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              {n.severity === 'advisory' ? (
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              ) : n.severity === 'success' ? (
                <CheckCircle2 className="h-4 w-4 text-[#1B7031] shrink-0 mt-0.5" />
              ) : (
                <Info className="h-4 w-4 text-[#1B7031] shrink-0 mt-0.5" />
              )}
              <div>
                <h3 className="font-display text-sm font-bold text-[#0E1F14]">{n.title}</h3>
                <p className="text-xs text-[#4A5D50] leading-relaxed mt-0.5">{n.message}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Subscribe Form */}
      <form onSubmit={handleSubscribe} className="border-t border-[#E2EAE3] bg-white p-4 space-y-3">
        <p className="font-display text-sm font-bold text-[#0E1F14]">
          Get Skardu Flight &amp; Rebooking Alerts
        </p>
        <div className="grid grid-cols-2 gap-2">
          <select
            aria-label="Route for alerts"
            value={route}
            onChange={(e) => setRoute(e.target.value)}
            className="rounded-xl border border-[#D4DFD5] px-3 py-2 text-xs text-[#0E1F14] bg-white"
          >
            <option value="ISB ↔ KDU">ISB ↔ KDU (Islamabad–Skardu)</option>
            <option value="LHE ↔ KDU">LHE ↔ KDU (Lahore–Skardu)</option>
            <option value="KHI ↔ KDU">KHI ↔ KDU (Karachi–Skardu)</option>
            <option value="ISB ↔ DXB">ISB ↔ DXB (International)</option>
          </select>
          <select
            aria-label="Notification channel"
            value={channel}
            onChange={(e) => setChannel(e.target.value as 'whatsapp' | 'email')}
            className="rounded-xl border border-[#D4DFD5] px-3 py-2 text-xs text-[#0E1F14] bg-white"
          >
            <option value="whatsapp">WhatsApp Alert</option>
            <option value="email">Email Alert</option>
          </select>
        </div>
        <div className="flex gap-2">
          <input
            type={channel === 'email' ? 'email' : 'tel'}
            required
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder={channel === 'email' ? 'you@example.com' : '+92 3XX XXXXXXX'}
            className="flex-1 min-w-0 rounded-xl border border-[#D4DFD5] px-3 py-2 text-xs text-[#0E1F14] focus:outline-none focus:ring-2 focus:ring-[#1B7031]"
          />
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 rounded-xl bg-[#1B7031] hover:bg-[#124C21] text-white text-xs font-semibold cursor-pointer shrink-0"
          >
            {submitting ? 'Saving...' : 'Subscribe'}
          </button>
        </div>
        {statusMsg && (
          <p
            className={`text-xs font-medium ${
              statusMsg.type === 'ok' ? 'text-[#1B7031]' : 'text-red-700'
            }`}
          >
            {statusMsg.text}
          </p>
        )}
      </form>
    </aside>
  );
}
