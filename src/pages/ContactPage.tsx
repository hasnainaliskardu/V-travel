import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Facebook,
  Loader2,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { WhatsAppIcon } from '../components/BrandIcons';
import { Navbar } from '../components/Navbar';
import { BUSINESS_INFO } from '../data/travelData';
import { buildWhatsAppBookingLink, submitContactInquiry } from '../services/flightProvider';

export function ContactPage() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Flight Ticket Reservation');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedId, setSubmittedId] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmittedId('');
    setSubmitting(true);
    try {
      const res = await submitContactInquiry({ name, phone, email, subject, message });
      setSubmittedId(res.inquiry.id);
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send inquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9F7]">
      <Navbar variant="solid" />

      <section className="bg-[#0E1F14] text-white py-14 sm:py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-8 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#8CC63F]">
            CMH Chowk, Gamba Skardu
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
            Contact V Travel &amp; Tours Skardu
          </h1>
          <p className="text-sm sm:text-base text-white/80 max-w-2xl">
            Call, message on WhatsApp, or visit our ticketing desk opposite NBP Bank at CMH Chowk.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-4 sm:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Contact Cards & Google Maps */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-3xl bg-white border border-[#E2EAE3] p-6 space-y-5">
              <div className="flex items-start gap-3.5">
                <MapPin className="h-5 w-5 text-[#1B7031] shrink-0 mt-1" />
                <div>
                  <h2 className="font-display text-base font-bold text-[#0E1F14]">
                    Office Address
                  </h2>
                  <p className="text-sm text-[#4A5D50] leading-relaxed mt-1">
                    {BUSINESS_INFO.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 pt-4 border-t border-[#E2EAE3]">
                <Phone className="h-5 w-5 text-[#1B7031] shrink-0 mt-1" />
                <div className="space-y-1.5">
                  <h2 className="font-display text-base font-bold text-[#0E1F14]">
                    Direct Phone &amp; Ticketing Desk
                  </h2>
                  <div className="flex flex-col gap-1">
                    <a
                      href={BUSINESS_INFO.phonePrimaryHref}
                      className="text-sm font-semibold text-[#1B7031] hover:underline font-mono-tabular"
                    >
                      {BUSINESS_INFO.phonePrimary} (Primary / WhatsApp)
                    </a>
                    <a
                      href={BUSINESS_INFO.phoneSecondaryHref}
                      className="text-sm font-semibold text-[#0E1F14] hover:text-[#1B7031] font-mono-tabular"
                    >
                      {BUSINESS_INFO.phoneSecondary} (Additional Desk Line)
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5 pt-4 border-t border-[#E2EAE3]">
                <Clock className="h-5 w-5 text-[#1B7031] shrink-0 mt-1" />
                <div>
                  <h2 className="font-display text-base font-bold text-[#0E1F14]">
                    Business Hours
                  </h2>
                  <p className="text-sm text-[#4A5D50] mt-1">{BUSINESS_INFO.hoursNote}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E2EAE3] flex flex-wrap gap-2.5">
                <a
                  href={buildWhatsAppBookingLink(
                    'Assalam-o-Alaikum V Travel & Tours Skardu! I have a travel inquiry.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1B7031] hover:bg-[#124C21] text-white text-xs font-semibold transition-colors"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  Chat on WhatsApp
                </a>
                <a
                  href={BUSINESS_INFO.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#D4DFD5] hover:border-[#1B7031] text-[#0E1F14] text-xs font-semibold transition-colors"
                >
                  <Facebook className="h-4 w-4 text-[#1B7031]" />
                  Facebook Page
                </a>
              </div>
            </div>

            {/* Google Maps Integration for CMH Chowk, Gamba Skardu */}
            <div className="rounded-3xl bg-white border border-[#E2EAE3] overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#E2EAE3] flex items-center justify-between gap-2">
                <span className="font-display text-sm font-bold text-[#0E1F14]">
                  Skardu Office Location Map
                </span>
                <a
                  href={BUSINESS_INFO.mapsQueryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B7031] hover:underline"
                >
                  Open in Google Maps
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
              <iframe
                title="V Travel & Tours Skardu — CMH Chowk Location Map"
                src={BUSINESS_INFO.mapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-64 border-0"
              />
            </div>
          </div>

          {/* Right: Validated Contact & Inquiry Form */}
          <div className="lg:col-span-7 rounded-3xl bg-white border border-[#E2EAE3] p-6 sm:p-8 shadow-sm">
            <h2 className="font-display text-2xl font-bold text-[#0E1F14]">
              Send an Inquiry to Our Skardu Team
            </h2>
            <p className="text-sm text-[#4A5D50] mt-1">
              Ask about group airline rates, Skardu tour customization, or document requirements.
            </p>

            {submittedId ? (
              <div className="mt-6 rounded-2xl bg-[#E9F5D8] border border-[#8CC63F]/40 p-6 space-y-3">
                <div className="flex items-center gap-2.5 text-[#1B7031]">
                  <CheckCircle2 className="h-6 w-6" />
                  <span className="font-display text-lg font-bold text-[#0E1F14]">
                    Inquiry Sent ({submittedId})
                  </span>
                </div>
                <p className="text-sm text-[#2A3F30] leading-relaxed">
                  Thank you for contacting V Travel &amp; Tours Skardu. Our desk will follow up via
                  phone or email shortly. For immediate assistance, message us on WhatsApp.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSubmittedId('')}
                    className="px-4 py-2 rounded-full bg-[#0E1F14] text-white text-xs font-semibold cursor-pointer"
                  >
                    Send Another Message
                  </button>
                  <a
                    href={buildWhatsAppBookingLink(`Assalam-o-Alaikum! I just sent inquiry ${submittedId}.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1B7031] text-white text-xs font-semibold"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    Follow up on WhatsApp
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#2A3F30] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full rounded-xl border border-[#D4DFD5] px-3.5 py-2.5 text-sm text-[#0E1F14] focus:outline-none focus:ring-2 focus:ring-[#1B7031]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#2A3F30] mb-1.5">
                      Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+92 3XX XXXXXXX"
                      className="w-full rounded-xl border border-[#D4DFD5] px-3.5 py-2.5 text-sm text-[#0E1F14] focus:outline-none focus:ring-2 focus:ring-[#1B7031]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#2A3F30] mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-[#D4DFD5] px-3.5 py-2.5 text-sm text-[#0E1F14] focus:outline-none focus:ring-2 focus:ring-[#1B7031]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#2A3F30] mb-1.5">
                      Inquiry Topic
                    </label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full rounded-xl border border-[#D4DFD5] bg-white px-3.5 py-2.5 text-sm text-[#0E1F14] focus:outline-none focus:ring-2 focus:ring-[#1B7031]"
                    >
                      <option value="Flight Ticket Reservation">Flight Ticket Reservation</option>
                      <option value="Skardu / Deosai Tour Package">Skardu / Deosai Tour Package</option>
                      <option value="International Visa / Travel Assistance">
                        International Travel Assistance
                      </option>
                      <option value="Corporate / Group Booking">Corporate / Group Booking</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2A3F30] mb-1.5">
                    Message *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your preferred travel dates, departure city, number of travelers, or questions..."
                    className="w-full rounded-xl border border-[#D4DFD5] px-3.5 py-2.5 text-sm text-[#0E1F14] focus:outline-none focus:ring-2 focus:ring-[#1B7031]"
                  />
                </div>

                {error && (
                  <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-medium text-red-800">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#1B7031] hover:bg-[#124C21] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Sending Inquiry...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Send Message
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
