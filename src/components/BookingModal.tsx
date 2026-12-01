import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Plane, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AIRPORTS, ASSETS, TOUR_PACKAGES } from '../data/travelData';
import {
  buildWhatsAppBookingLink,
  submitBookingRequest,
  type SavedBookingResponse,
} from '../services/flightProvider';
import { WhatsAppIcon } from './BrandIcons';

export function BookingModal() {
  const { bookingModalOpen, bookingPrefill, closeBookingModal, currency } = useApp();

  const [bookingType, setBookingType] = useState<'flight' | 'package' | 'bundle'>('flight');
  const [tripType, setTripType] = useState<'one-way' | 'round-trip'>('round-trip');
  const [departureCity, setDepartureCity] = useState('Islamabad (ISB)');
  const [destinationCity, setDestinationCity] = useState('Skardu (KDU)');
  const [departureDate, setDepartureDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [passengers, setPassengers] = useState(2);
  const [cabinClass, setCabinClass] = useState('Economy');
  const [seatPreference, setSeatPreference] = useState('');
  const [packageName, setPackageName] = useState('');
  const [passengerName, setPassengerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState<SavedBookingResponse | null>(null);

  useEffect(() => {
    if (!bookingModalOpen) return;
    setError('');
    setConfirmation(null);
    setBookingType(bookingPrefill.bookingType ?? 'flight');
    setTripType(bookingPrefill.tripType ?? 'round-trip');
    setDepartureCity(bookingPrefill.departureCity ?? 'Islamabad (ISB)');
    setDestinationCity(bookingPrefill.destinationCity ?? 'Skardu (KDU)');
    const defaultDep = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
    const defaultRet = new Date(Date.now() + 12 * 86400000).toISOString().slice(0, 10);
    setDepartureDate(bookingPrefill.departureDate || defaultDep);
    setReturnDate(bookingPrefill.returnDate || defaultRet);
    setPassengers(bookingPrefill.passengers ?? 2);
    setCabinClass(bookingPrefill.cabinClass ?? 'Economy');
    setSeatPreference(bookingPrefill.seatPreference ?? '');
    setPackageName(bookingPrefill.packageName ?? TOUR_PACKAGES[0].title);
    setNotes(bookingPrefill.notes ?? '');
  }, [bookingModalOpen, bookingPrefill]);

  if (!bookingModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!passengerName.trim() || passengerName.trim().length < 2) {
      setError('Please enter the lead passenger full name.');
      return;
    }
    if (!phone.trim() || phone.trim().length < 7) {
      setError('Please enter a valid contact or WhatsApp number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!departureDate) {
      setError('Please select a departure date.');
      return;
    }
    if (tripType === 'round-trip' && bookingType !== 'package' && returnDate && returnDate < departureDate) {
      setError('Return date cannot be earlier than departure date.');
      return;
    }

    setSubmitting(true);
    try {
      const saved = await submitBookingRequest({
        bookingType,
        tripType,
        departureCity,
        destinationCity,
        departureDate,
        returnDate: tripType === 'round-trip' ? returnDate : undefined,
        passengers,
        cabinClass,
        seatPreference: seatPreference || undefined,
        packageName: bookingType !== 'flight' ? packageName : undefined,
        passengerName: passengerName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        notes: notes.trim() || undefined,
        currency,
      });
      setConfirmation(saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit booking request.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappSummary = confirmation
    ? `Assalam-o-Alaikum V Travel & Tours Skardu! I submitted booking request ${confirmation.booking.refId} (${confirmation.booking.bookingType.toUpperCase()}) for ${confirmation.booking.passengers} traveler(s) on ${confirmation.booking.departureDate}. Name: ${confirmation.booking.passengerName}.`
    : '';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1F14]/70 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
    >
      <div className="relative w-full max-w-3xl rounded-3xl bg-white border border-[#E2EAE3] shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Skardu Landscape Header Strip */}
        <div className="relative h-32 sm:h-36 shrink-0 overflow-hidden bg-[#0E1F14]">
          <img
            src={ASSETS.shangrilaLake}
            alt="Kachura Lake Skardu landscape"
            className="h-full w-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E1F14]/90 via-[#0E1F14]/45 to-transparent" />
          <button
            type="button"
            aria-label="Close booking modal"
            onClick={closeBookingModal}
            className="absolute top-3.5 right-3.5 h-10 w-10 rounded-full bg-white/90 text-[#0E1F14] flex items-center justify-center hover:bg-white transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="absolute bottom-4 left-5 right-14">
            <p className="text-xs font-medium text-[#8CC63F]">
              V Travel &amp; Tours Skardu · Desk Verification Request
            </p>
            <h2 id="booking-modal-title" className="font-display text-xl sm:text-2xl font-bold text-white">
              {confirmation ? 'Booking Request Received' : 'Request Flight or Tour Reservation'}
            </h2>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-7 overflow-y-auto">
          {confirmation ? (
            <div className="space-y-6">
              <div className="flex items-start gap-4 rounded-2xl bg-[#E9F5D8] p-5 border border-[#8CC63F]/40">
                <CheckCircle2 className="h-7 w-7 text-[#1B7031] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#1B7031]">
                    Reference ID: <span className="font-mono-tabular">{confirmation.booking.refId}</span>
                  </p>
                  <p className="font-display text-lg font-bold text-[#0E1F14]">
                    Status: {confirmation.booking.status}
                  </p>
                  <p className="text-sm text-[#2A3F30] leading-relaxed">{confirmation.message}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm border border-[#E2EAE3] rounded-2xl p-4 bg-[#F7F9F7]">
                <div>
                  <span className="text-xs text-[#4A5D50] block">Lead Traveler</span>
                  <span className="font-semibold text-[#0E1F14]">{confirmation.booking.passengerName}</span>
                </div>
                <div>
                  <span className="text-xs text-[#4A5D50] block">Route / Package</span>
                  <span className="font-semibold text-[#0E1F14]">
                    {confirmation.booking.packageName ||
                      `${confirmation.booking.departureCity} → ${confirmation.booking.destinationCity}`}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-[#4A5D50] block">Travel Date</span>
                  <span className="font-semibold text-[#0E1F14] font-mono-tabular">
                    {confirmation.booking.departureDate}
                    {confirmation.booking.returnDate ? ` to ${confirmation.booking.returnDate}` : ''}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-[#4A5D50] block">Travelers &amp; Cabin</span>
                  <span className="font-semibold text-[#0E1F14]">
                    {confirmation.booking.passengers} Traveler(s) · {confirmation.booking.cabinClass}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <a
                  href={buildWhatsAppBookingLink(whatsappSummary)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#1B7031] hover:bg-[#124C21] text-white text-sm font-semibold transition-colors"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  Fast-Track via WhatsApp
                </a>
                <button
                  type="button"
                  onClick={closeBookingModal}
                  className="px-5 py-3 rounded-full border border-[#E2EAE3] text-sm font-semibold text-[#0E1F14] hover:bg-[#F3F6F3] transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Booking Type Tabs */}
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#F3F6F3]">
                {(['flight', 'package', 'bundle'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setBookingType(type)}
                    className={`py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      bookingType === type
                        ? 'bg-[#0E1F14] text-white shadow-sm'
                        : 'text-[#4A5D50] hover:text-[#0E1F14]'
                    }`}
                  >
                    {type === 'flight'
                      ? 'Flight Ticket'
                      : type === 'package'
                        ? 'Tour Package'
                        : 'Flight + Tour'}
                  </button>
                ))}
              </div>

              {/* Flight Specific Fields */}
              {bookingType !== 'package' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    {(['round-trip', 'one-way'] as const).map((tType) => (
                      <button
                        key={tType}
                        type="button"
                        onClick={() => setTripType(tType)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                          tripType === tType
                            ? 'bg-[#1B7031] text-white border-[#1B7031]'
                            : 'bg-white text-[#4A5D50] border-[#E2EAE3] hover:border-[#1B7031]'
                        }`}
                      >
                        {tType === 'round-trip' ? 'Round-Trip' : 'One-Way'}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#2A3F30] mb-1.5">
                        Departure City
                      </label>
                      <select
                        value={departureCity}
                        onChange={(e) => setDepartureCity(e.target.value)}
                        className="w-full rounded-xl border border-[#D4DFD5] bg-white px-3.5 py-2.5 text-sm text-[#0E1F14] focus:outline-none focus:ring-2 focus:ring-[#1B7031]"
                      >
                        {AIRPORTS.map((a) => (
                          <option key={a.code} value={`${a.city} (${a.code})`}>
                            {a.city} ({a.code}) — {a.airport}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#2A3F30] mb-1.5">
                        Destination City
                      </label>
                      <select
                        value={destinationCity}
                        onChange={(e) => setDestinationCity(e.target.value)}
                        className="w-full rounded-xl border border-[#D4DFD5] bg-white px-3.5 py-2.5 text-sm text-[#0E1F14] focus:outline-none focus:ring-2 focus:ring-[#1B7031]"
                      >
                        {AIRPORTS.map((a) => (
                          <option key={a.code} value={`${a.city} (${a.code})`}>
                            {a.city} ({a.code}) — {a.airport}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Tour Package Selector */}
              {bookingType !== 'flight' && (
                <div>
                  <label className="block text-xs font-semibold text-[#2A3F30] mb-1.5">
                    Selected Tour Package
                  </label>
                  <select
                    value={packageName}
                    onChange={(e) => setPackageName(e.target.value)}
                    className="w-full rounded-xl border border-[#D4DFD5] bg-white px-3.5 py-2.5 text-sm text-[#0E1F14] focus:outline-none focus:ring-2 focus:ring-[#1B7031]"
                  >
                    {TOUR_PACKAGES.map((p) => (
                      <option key={p.id} value={p.title}>
                        {p.title} ({p.duration})
                      </option>
                    ))}
                    <option value="Custom Skardu / Gilgit-Baltistan Itinerary">
                      Custom Skardu / Gilgit-Baltistan Itinerary
                    </option>
                  </select>
                </div>
              )}

              {/* Dates, Passengers & Cabin */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#2A3F30] mb-1.5">
                    Departure Date
                  </label>
                  <input
                    type="date"
                    required
                    value={departureDate}
                    onChange={(e) => setDepartureDate(e.target.value)}
                    className="w-full rounded-xl border border-[#D4DFD5] px-3 py-2.5 text-sm font-mono-tabular text-[#0E1F14] focus:outline-none focus:ring-2 focus:ring-[#1B7031]"
                  />
                </div>
                {tripType === 'round-trip' && bookingType !== 'package' && (
                  <div>
                    <label className="block text-xs font-semibold text-[#2A3F30] mb-1.5">
                      Return Date
                    </label>
                    <input
                      type="date"
                      value={returnDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      className="w-full rounded-xl border border-[#D4DFD5] px-3 py-2.5 text-sm font-mono-tabular text-[#0E1F14] focus:outline-none focus:ring-2 focus:ring-[#1B7031]"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-[#2A3F30] mb-1.5">
                    Travelers
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={passengers}
                    onChange={(e) => setPassengers(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                    className="w-full rounded-xl border border-[#D4DFD5] px-3 py-2.5 text-sm font-mono-tabular text-[#0E1F14] focus:outline-none focus:ring-2 focus:ring-[#1B7031]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#2A3F30] mb-1.5">
                    Cabin / Comfort
                  </label>
                  <select
                    value={cabinClass}
                    onChange={(e) => setCabinClass(e.target.value)}
                    className="w-full rounded-xl border border-[#D4DFD5] bg-white px-3 py-2.5 text-sm text-[#0E1F14] focus:outline-none focus:ring-2 focus:ring-[#1B7031]"
                  >
                    <option value="Economy">Economy</option>
                    <option value="Executive Economy">Executive Economy</option>
                    <option value="Business">Business Class</option>
                  </select>
                </div>
              </div>

              {/* Passenger Contact Info */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2 border-t border-[#E2EAE3]">
                <div>
                  <label className="block text-xs font-semibold text-[#2A3F30] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ali Haider"
                    value={passengerName}
                    onChange={(e) => setPassengerName(e.target.value)}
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
                    placeholder="+92 3XX XXXXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-[#D4DFD5] px-3.5 py-2.5 text-sm text-[#0E1F14] focus:outline-none focus:ring-2 focus:ring-[#1B7031]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#2A3F30] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-[#D4DFD5] px-3.5 py-2.5 text-sm text-[#0E1F14] focus:outline-none focus:ring-2 focus:ring-[#1B7031]"
                  />
                </div>
              </div>

              {seatPreference && (
                <div className="rounded-xl bg-[#F3F6F3] px-3.5 py-2 text-xs text-[#2A3F30] flex items-center justify-between">
                  <span>
                    Preferred Seat Selection: <strong className="font-mono-tabular">{seatPreference}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSeatPreference('')}
                    className="text-[#1B7031] font-semibold hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#2A3F30] mb-1.5">
                  Additional Requirements (baggage, hotel category, CNIC/passport notes)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional: extra luggage, window seat for K2 view, child travelers, or hotel preference..."
                  className="w-full rounded-xl border border-[#D4DFD5] px-3.5 py-2 text-sm text-[#0E1F14] focus:outline-none focus:ring-2 focus:ring-[#1B7031]"
                />
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-medium text-red-800">
                  {error}
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
                <p className="text-xs text-[#4A5D50]">
                  No instant charge. Live fares &amp; seats are confirmed by our Skardu desk.
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#1B7031] hover:bg-[#124C21] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting Request...
                    </>
                  ) : (
                    <>
                      <Plane className="h-4 w-4" />
                      Submit Booking Request
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
