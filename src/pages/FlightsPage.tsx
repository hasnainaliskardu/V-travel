import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  Check,
  Info,
  Luggage,
  Plane,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { WhatsAppIcon } from '../components/BrandIcons';
import { Navbar } from '../components/Navbar';
import { useApp } from '../context/AppContext';
import { AIRPORTS, ASSETS, CURRENCIES, type CurrencyCode } from '../data/travelData';
import {
  buildWhatsAppBookingLink,
  fetchProviderStatus,
  getMatchingCorridors,
  type ProviderStatusResponse,
} from '../services/flightProvider';

const CABIN_ROWS = [
  { row: 1, tier: 'Business / Front', seats: ['1A', '1B', '1E', '1F'] },
  { row: 2, tier: 'Business / Front', seats: ['2A', '2B', '2E', '2F'] },
  { row: 3, tier: 'Extra Legroom', seats: ['3A', '3B', '3C', '3D', '3E', '3F'] },
  { row: 4, tier: 'Standard Cabin', seats: ['4A', '4B', '4C', '4D', '4E', '4F'] },
  { row: 5, tier: 'Standard Cabin', seats: ['5A', '5B', '5C', '5D', '5E', '5F'] },
  { row: 6, tier: 'Standard Cabin', seats: ['6A', '6B', '6C', '6D', '6E', '6F'] },
  { row: 7, tier: 'Standard Cabin', seats: ['7A', '7B', '7C', '7D', '7E', '7F'] },
];

export function FlightsPage() {
  const {
    flightSearchState,
    setFlightSearchState,
    openBookingModal,
    formatRange,
    currency,
    setCurrency,
    setAssistantOpen,
  } = useApp();

  const [providerStatus, setProviderStatus] = useState<ProviderStatusResponse | null>(null);
  const [sortBy, setSortBy] = useState<'recommended' | 'indicative'>('recommended');
  const [filterWeatherOnly, setFilterWeatherOnly] = useState(false);
  const [extraBaggageRequested, setExtraBaggageRequested] = useState(false);
  const [selectedCorridorId, setSelectedCorridorId] = useState<string>('');
  const [selectedSeats, setSelectedSeats] = useState<string[]>(['3A']);

  useEffect(() => {
    void fetchProviderStatus(flightSearchState.fromCode, flightSearchState.toCode)
      .then(setProviderStatus)
      .catch(() => setProviderStatus(null));
  }, [flightSearchState.fromCode, flightSearchState.toCode]);

  const corridors = useMemo(() => {
    let list = getMatchingCorridors(flightSearchState);
    if (filterWeatherOnly) {
      list = list.filter((c) => c.weatherDependent);
    }
    if (sortBy === 'indicative') {
      list = [...list].sort((a, b) => a.indicativeRangePKR[0] - b.indicativeRangePKR[0]);
    }
    return list;
  }, [flightSearchState, filterWeatherOnly, sortBy]);

  const activeCorridor =
    corridors.find((c) => c.id === selectedCorridorId) ?? corridors[0] ?? null;

  const swapAirports = () => {
    setFlightSearchState((prev) => ({
      ...prev,
      fromCode: prev.toCode,
      toCode: prev.fromCode,
    }));
  };

  const toggleSeat = (seatId: string) => {
    setSelectedSeats((prev) => {
      if (prev.includes(seatId)) {
        return prev.filter((s) => s !== seatId);
      }
      if (prev.length >= flightSearchState.passengers) {
        return [...prev.slice(1), seatId];
      }
      return [...prev, seatId];
    });
  };

  const handleRequestReservation = () => {
    if (!activeCorridor) return;
    openBookingModal({
      bookingType: 'flight',
      tripType: flightSearchState.tripType,
      departureCity: `${activeCorridor.fromCity} (${activeCorridor.fromCode})`,
      destinationCity: `${activeCorridor.toCity} (${activeCorridor.toCode})`,
      departureDate: flightSearchState.departureDate,
      returnDate: flightSearchState.returnDate,
      passengers: flightSearchState.passengers,
      cabinClass: flightSearchState.cabinClass,
      seatPreference: selectedSeats.join(', '),
      notes: extraBaggageRequested
        ? 'Requested extra checked luggage allowance.'
        : undefined,
    });
  };

  return (
    <div className="min-h-screen bg-[#F7F9F7]">
      <Navbar variant="solid" />

      {/* Top Search Banner (Adapted from LevelTravel/Travelexa references in V Travel Forest Green) */}
      <section className="relative bg-[#0E1F14] text-white overflow-hidden">
        <img
          src={ASSETS.flightMountains}
          alt="Commercial airliner flying above the snow-capped Karakoram mountains"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0E1F14]/95 via-[#0E1F14]/80 to-[#1B7031]/55" />

        <div className="relative mx-auto max-w-[1280px] px-4 sm:px-8 py-10 sm:py-12 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8CC63F] mb-1">
                Airline Ticketing &amp; Route Planning Desk
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
                Domestic &amp; International Flight Requests
              </h1>
            </div>

            <div className="flex items-center gap-2">
              {(['round-trip', 'one-way'] as const).map((tType) => (
                <button
                  key={tType}
                  type="button"
                  onClick={() =>
                    setFlightSearchState((prev) => ({ ...prev, tripType: tType }))
                  }
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    flightSearchState.tripType === tType
                      ? 'bg-[#8CC63F] text-[#0E1F14]'
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  {tType === 'round-trip' ? 'Round-Trip' : 'One-Way'}
                </button>
              ))}
            </div>
          </div>

          {/* Search Bar matching reference */}
          <div className="rounded-2xl bg-white p-3 sm:p-4 text-[#0E1F14] shadow-xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
            <div className="lg:col-span-3">
              <label className="block text-[11px] font-semibold text-[#4A5D50] mb-1">
                Departure
              </label>
              <select
                value={flightSearchState.fromCode}
                onChange={(e) =>
                  setFlightSearchState((prev) => ({ ...prev, fromCode: e.target.value }))
                }
                className="w-full rounded-xl border border-[#D4DFD5] bg-[#F7F9F7] px-3 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#1B7031]"
              >
                {AIRPORTS.map((a) => (
                  <option key={a.code} value={a.code}>
                    {a.city} ({a.code})
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-1 flex justify-center">
              <button
                type="button"
                aria-label="Swap departure and destination airports"
                onClick={swapAirports}
                className="h-10 w-10 rounded-xl bg-[#F3F6F3] hover:bg-[#E9F5D8] text-[#1B7031] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowLeftRight className="h-4 w-4" />
              </button>
            </div>

            <div className="lg:col-span-3">
              <label className="block text-[11px] font-semibold text-[#4A5D50] mb-1">
                Destination
              </label>
              <select
                value={flightSearchState.toCode}
                onChange={(e) =>
                  setFlightSearchState((prev) => ({ ...prev, toCode: e.target.value }))
                }
                className="w-full rounded-xl border border-[#D4DFD5] bg-[#F7F9F7] px-3 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#1B7031]"
              >
                {AIRPORTS.map((a) => (
                  <option key={a.code} value={a.code}>
                    {a.city} ({a.code})
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <label className="block text-[11px] font-semibold text-[#4A5D50] mb-1">
                Departure Date
              </label>
              <input
                type="date"
                value={flightSearchState.departureDate}
                onChange={(e) =>
                  setFlightSearchState((prev) => ({ ...prev, departureDate: e.target.value }))
                }
                className="w-full rounded-xl border border-[#D4DFD5] bg-[#F7F9F7] px-3 py-2.5 text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#1B7031]"
              />
            </div>

            <div className="lg:col-span-3 grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-[#4A5D50] mb-1">
                  Travelers
                </label>
                <select
                  value={flightSearchState.passengers}
                  onChange={(e) =>
                    setFlightSearchState((prev) => ({
                      ...prev,
                      passengers: Number(e.target.value),
                    }))
                  }
                  className="w-full rounded-xl border border-[#D4DFD5] bg-[#F7F9F7] px-2.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#1B7031]"
                >
                  {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                    <option key={n} value={n}>
                      {n} Pax
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#4A5D50] mb-1">
                  Cabin
                </label>
                <select
                  value={flightSearchState.cabinClass}
                  onChange={(e) =>
                    setFlightSearchState((prev) => ({ ...prev, cabinClass: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#D4DFD5] bg-[#F7F9F7] px-2.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#1B7031]"
                >
                  <option value="Economy">Economy</option>
                  <option value="Executive Economy">Executive</option>
                  <option value="Business">Business</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Honest GDS / Provider Status Notice + Filter Strip */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-8 pt-6 space-y-5">
        <div className="rounded-2xl bg-[#E9F5D8] border border-[#8CC63F]/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-[#1B7031] shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-[#1E3325] leading-relaxed">
              <strong className="font-semibold text-[#0E1F14]">
                {providerStatus?.mode === 'live_gds'
                  ? `Connected Provider: ${providerStatus.providerName}`
                  : 'Desk Verification Mode (Live Airline GDS Pending): '}
              </strong>
              {providerStatus?.notice ??
                'Typical route corridors and indicative fare ranges are shown for planning. Our Skardu desk verifies live seat availability and exact airline tariffs before issuing any ticket.'}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAssistantOpen(true)}
            className="px-4 py-2 rounded-full bg-[#0E1F14] text-white text-xs font-semibold hover:bg-[#1B7031] transition-colors shrink-0 cursor-pointer whitespace-nowrap"
          >
            Ask Travel Agent
          </button>
        </div>

        {/* Filter Bar matching reference */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A5D50] mr-1">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters:
            </span>
            <button
              type="button"
              onClick={() => setSortBy('recommended')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                sortBy === 'recommended'
                  ? 'bg-[#0E1F14] text-white border-[#0E1F14]'
                  : 'bg-white text-[#2A3F30] border-[#D4DFD5] hover:border-[#1B7031]'
              }`}
            >
              Recommended Corridors
            </button>
            <button
              type="button"
              onClick={() => setSortBy('indicative')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                sortBy === 'indicative'
                  ? 'bg-[#0E1F14] text-white border-[#0E1F14]'
                  : 'bg-white text-[#2A3F30] border-[#D4DFD5] hover:border-[#1B7031]'
              }`}
            >
              Lowest Indicative Range
            </button>
            <button
              type="button"
              onClick={() => setFilterWeatherOnly((p) => !p)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                filterWeatherOnly
                  ? 'bg-[#1B7031] text-white border-[#1B7031]'
                  : 'bg-white text-[#2A3F30] border-[#D4DFD5] hover:border-[#1B7031]'
              }`}
            >
              Mountain Weather Routes Only
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#4A5D50] font-medium">Display Currency:</span>
            <select
              aria-label="Flight estimate currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="rounded-lg border border-[#D4DFD5] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0E1F14]"
            >
              {Object.values(CURRENCIES).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* 3-Column Flight Availability & Seat Preference Workspace (inspired by attached desktop reference) */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-8 py-8 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Route Corridor Cards */}
          <div className="lg:col-span-5 space-y-4">
            {corridors.map((cor) => {
              const selected = activeCorridor?.id === cor.id;
              return (
                <div
                  key={cor.id}
                  onClick={() => setSelectedCorridorId(cor.id)}
                  className={`rounded-3xl bg-white p-5 sm:p-6 border transition-all cursor-pointer ${
                    selected
                      ? 'border-[#1B7031] ring-2 ring-[#1B7031]/15 shadow-md'
                      : 'border-[#E2EAE3] hover:border-[#8CC63F]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[#1B7031]">
                        {cor.carrierCategory}
                      </p>
                      <h2 className="font-display text-lg font-bold text-[#0E1F14] mt-0.5">
                        {cor.fromCity} ({cor.fromCode}) → {cor.toCity} ({cor.toCode})
                      </h2>
                    </div>
                    <span className="font-mono-tabular text-xs font-semibold text-[#4A5D50]">
                      {cor.typicalDuration}
                    </span>
                  </div>

                  {/* Timeline Strip */}
                  <div className="mt-4 rounded-2xl bg-[#F7F9F7] border border-[#E2EAE3] p-4 space-y-2.5">
                    <div className="flex items-center justify-between text-sm font-semibold text-[#0E1F14]">
                      <span>{cor.fromAirport}</span>
                      <Plane className="h-4 w-4 text-[#1B7031]" />
                      <span>{cor.toAirport}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-[#4A5D50]">
                      <span>{cor.typicalWindow}</span>
                      <span className="font-semibold text-[#1B7031]">{cor.stopsLabel}</span>
                    </div>
                  </div>

                  {/* Baggage & Weather Advisory Checklist */}
                  <div className="mt-4 space-y-2 text-xs text-[#2A3F30]">
                    <div className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-[#1B7031] shrink-0" />
                      <span>{cor.baggageNote}</span>
                    </div>
                    {cor.weatherDependent && (
                      <div className="flex items-start gap-2">
                        <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
                        <span>
                          Mountain visual-flight corridor — our desk monitors morning visibility and assists with free re-routing when carriers adjust.
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#E2EAE3] flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[11px] text-[#4A5D50] block">
                        Indicative Range (Subject to Live GDS)
                      </span>
                      <span className="font-display text-base font-bold text-[#0E1F14] font-mono-tabular">
                        {formatRange(cor.indicativeRangePKR[0], cor.indicativeRangePKR[1])}
                      </span>
                    </div>
                    <span
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${
                        selected
                          ? 'bg-[#1B7031] text-white'
                          : 'bg-[#F3F6F3] text-[#0E1F14]'
                      }`}
                    >
                      {selected ? 'Selected' : 'Select Route'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* CENTER COLUMN: Interactive Cabin Seat Preference Selector (matching aircraft cabin reference) */}
          <div className="lg:col-span-4 rounded-3xl bg-white border border-[#E2EAE3] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0E1F14]">
                  Seat Preference Map
                </h2>
                <p className="text-xs text-[#4A5D50]">
                  Select up to {flightSearchState.passengers} preferred seat(s) for desk request
                </p>
              </div>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#4A5D50] pb-2 border-b border-[#E2EAE3]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-[#E9F5D8] border border-[#8CC63F]" />
                Front / Window
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-[#F3F6F3] border border-[#D4DFD5]" />
                Standard
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-[#0E1F14]" />
                Your Request
              </span>
            </div>

            {/* Fuselage Cabin Container */}
            <div className="rounded-t-[56px] sm:rounded-t-[72px] rounded-b-3xl border border-[#D4DFD5] bg-[#F7F9F7] px-2.5 sm:px-4 pt-7 sm:pt-8 pb-5 space-y-2">
              <div className="text-center text-[11px] font-semibold uppercase tracking-wider text-[#4A5D50] pb-2">
                Cockpit · Karakoram Scenic Side (A / F)
              </div>

              {CABIN_ROWS.map((r) => (
                <div key={r.row} className="flex items-center justify-between gap-1">
                  <div className="flex gap-1 sm:gap-1.5">
                    {r.seats.slice(0, r.seats.length / 2).map((seat) => {
                      const isPicked = selectedSeats.includes(seat);
                      const isFront = r.row <= 3;
                      return (
                        <button
                          key={seat}
                          type="button"
                          onClick={() => toggleSeat(seat)}
                          className={`h-8 w-8 sm:h-9 sm:w-9 rounded-lg text-[11px] sm:text-xs font-mono-tabular font-semibold transition-colors cursor-pointer border ${
                            isPicked
                              ? 'bg-[#0E1F14] text-white border-[#0E1F14]'
                              : isFront
                                ? 'bg-[#E9F5D8] text-[#124C21] border-[#8CC63F]/60 hover:bg-[#8CC63F]/40'
                                : 'bg-white text-[#2A3F30] border-[#D4DFD5] hover:border-[#1B7031]'
                          }`}
                        >
                          {seat}
                        </button>
                      );
                    })}
                  </div>

                  <span className="text-[11px] font-mono-tabular text-[#4A5D50] px-0.5 sm:px-1">
                    {r.row}
                  </span>

                  <div className="flex gap-1 sm:gap-1.5">
                    {r.seats.slice(r.seats.length / 2).map((seat) => {
                      const isPicked = selectedSeats.includes(seat);
                      const isFront = r.row <= 3;
                      return (
                        <button
                          key={seat}
                          type="button"
                          onClick={() => toggleSeat(seat)}
                          className={`h-8 w-8 sm:h-9 sm:w-9 rounded-lg text-[11px] sm:text-xs font-mono-tabular font-semibold transition-colors cursor-pointer border ${
                            isPicked
                              ? 'bg-[#0E1F14] text-white border-[#0E1F14]'
                              : isFront
                                ? 'bg-[#E9F5D8] text-[#124C21] border-[#8CC63F]/60 hover:bg-[#8CC63F]/40'
                                : 'bg-white text-[#2A3F30] border-[#D4DFD5] hover:border-[#1B7031]'
                          }`}
                        >
                          {seat}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-[#1B7031] text-white px-4 py-2.5 text-xs font-semibold flex items-center justify-between">
              <span>Preferred Seats Selected:</span>
              <span className="font-mono-tabular">
                {selectedSeats.length > 0 ? selectedSeats.join(', ') : 'Any Available'}
              </span>
            </div>
          </div>

          {/* RIGHT COLUMN: Reservation Summary & Request Action */}
          <div className="lg:col-span-3 space-y-4">
            <div className="rounded-3xl bg-white border border-[#E2EAE3] p-5 sm:p-6 space-y-4 shadow-sm">
              <h2 className="font-display text-lg font-bold text-[#0E1F14]">
                Your Flight Request
              </h2>

              {activeCorridor && (
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between gap-2">
                    <span className="text-[#4A5D50]">Corridor</span>
                    <span className="font-semibold text-[#0E1F14] font-mono-tabular">
                      {activeCorridor.fromCode} → {activeCorridor.toCode}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#4A5D50]">Departure</span>
                    <span className="font-semibold text-[#0E1F14] font-mono-tabular">
                      {flightSearchState.departureDate}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#4A5D50]">Travelers</span>
                    <span className="font-semibold text-[#0E1F14]">
                      {flightSearchState.passengers} · {flightSearchState.cabinClass}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#4A5D50]">Seat Request</span>
                    <span className="font-semibold text-[#1B7031] font-mono-tabular">
                      {selectedSeats.join(', ') || 'Desk Choice'}
                    </span>
                  </div>

                  {/* Extra Luggage Toggle matching reference */}
                  <div className="pt-2 border-t border-[#E2EAE3] flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2A3F30]">
                      <Luggage className="h-4 w-4 text-[#1B7031]" />
                      Request Extra Baggage
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={extraBaggageRequested}
                      onClick={() => setExtraBaggageRequested((p) => !p)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                        extraBaggageRequested ? 'bg-[#1B7031]' : 'bg-[#D4DFD5]'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          extraBaggageRequested ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="pt-3 border-t border-[#E2EAE3]">
                    <span className="text-xs text-[#4A5D50] block">
                      Indicative Estimate ({flightSearchState.passengers} pax)
                    </span>
                    <span className="font-display text-xl font-bold text-[#0E1F14] font-mono-tabular">
                      {formatRange(
                        activeCorridor.indicativeRangePKR[0] * flightSearchState.passengers,
                        activeCorridor.indicativeRangePKR[1] * flightSearchState.passengers
                      )}
                    </span>
                    <p className="text-[11px] text-[#4A5D50] mt-1">
                      Final ticket price &amp; seat availability confirmed by V Travel Skardu desk.
                    </p>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleRequestReservation}
                className="w-full py-3.5 px-4 rounded-full bg-[#0E1F14] hover:bg-[#1B7031] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Request Seat &amp; Live Quote
              </button>

              <a
                href={buildWhatsAppBookingLink(
                  `Assalam-o-Alaikum V Travel Skardu! Please check live availability & fare for ${flightSearchState.fromCode} to ${flightSearchState.toCode} on ${flightSearchState.departureDate} (${flightSearchState.passengers} pax, ${flightSearchState.cabinClass}, seats: ${selectedSeats.join(', ') || 'any'}).`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-full border border-[#1B7031] text-[#1B7031] hover:bg-[#E9F5D8] text-xs font-semibold transition-colors"
              >
                <WhatsAppIcon className="h-4 w-4" />
                Verify Instantly on WhatsApp
              </a>
            </div>

            <div className="rounded-2xl bg-[#F3F6F3] border border-[#E2EAE3] p-4 flex items-start gap-3 text-xs text-[#2A3F30]">
              <ShieldCheck className="h-5 w-5 text-[#1B7031] shrink-0" />
              <p className="leading-relaxed">
                Zero automated card charges. We confirm real-time airline seats first and share an
                official fare quote before ticket issuance.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
