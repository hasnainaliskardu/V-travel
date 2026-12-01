import React, { useState } from 'react';
import {
  ArrowUpRight,
  Award,
  Calendar,
  CheckCircle2,
  Compass,
  Facebook,
  Globe,
  MapPin,
  MessageCircle,
  Plane,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { useApp } from '../context/AppContext';
import {
  AIRPORTS,
  ASSETS,
  BUSINESS_INFO,
  CURRENCIES,
  TESTIMONIALS,
  TOUR_PACKAGES,
  type CurrencyCode,
  type LanguageCode,
} from '../data/travelData';
import { buildWhatsAppBookingLink } from '../services/flightProvider';

export function HomePage() {
  const {
    navigate,
    openBookingModal,
    formatPrice,
    currency,
    setCurrency,
    language,
    setLanguage,
    t,
    flightSearchState,
    setFlightSearchState,
  } = useApp();

  const [quickFrom, setQuickFrom] = useState(flightSearchState.fromCode);
  const [quickTo, setQuickTo] = useState(flightSearchState.toCode);
  const [quickTrip, setQuickTrip] = useState<'one-way' | 'round-trip'>(flightSearchState.tripType);
  const [quickDate, setQuickDate] = useState(flightSearchState.departureDate);
  const [quickPax, setQuickPax] = useState(flightSearchState.passengers);

  const handleQuickFlightSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setFlightSearchState((prev) => ({
      ...prev,
      tripType: quickTrip,
      fromCode: quickFrom,
      toCode: quickTo,
      departureDate: quickDate,
      passengers: quickPax,
    }));
    navigate('/flights');
  };

  return (
    <div dir={t.dir} className="min-h-screen bg-[#F7F9F7]">
      {/* 1. ROAVIA-INSPIRED GLASS-FRAMED HERO */}
      <section className="relative w-full bg-[#0E1F14] px-3 sm:px-6 lg:px-10 pt-3 sm:pt-6 pb-8 overflow-hidden">
        {/* Ambient mountain backdrop behind the glass frame */}
        <img
          src={ASSETS.heroKarakoram}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-35 blur-md scale-105 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0E1F14]/70 via-[#0E1F14]/45 to-[#0E1F14]/90 pointer-events-none" />

        {/* Framed Glass Container (matching Roavia reference) */}
        <div className="relative mx-auto max-w-[1320px] rounded-[28px] border-2 border-white/35 overflow-hidden shadow-2xl min-h-[600px] lg:min-h-[670px] flex flex-col justify-between p-4 sm:p-7">
          <img
            src={ASSETS.heroKarakoram}
            alt="Traveler standing on a dramatic rocky ridge overlooking Skardu Valley and the Karakoram peaks at golden hour"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E1F14]/85 via-[#0E1F14]/35 to-[#0E1F14]/45" />

          {/* Floating Glass Navbar inside Hero Frame */}
          <Navbar variant="hero" />

          {/* Centered Editorial Hero Typography */}
          <div className="relative z-10 my-auto py-14 sm:py-20 text-center max-w-4xl mx-auto">
            <p className="font-script text-5xl sm:text-6xl lg:text-7xl font-bold text-[#8CC63F] -mb-4 sm:-mb-6 relative z-20 drop-shadow-[0_4px_16px_rgba(0,0,0,0.45)]">
              {t.heroScript}
            </p>
            <h1
              className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold uppercase tracking-tight text-white leading-[0.95] drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)]"
              style={{ textWrap: 'balance' }}
            >
              {t.heroTitle}
            </h1>
            <p className="mt-4 text-sm sm:text-base text-white/90 max-w-2xl mx-auto leading-relaxed font-normal">
              {t.heroSubtitle}
            </p>

            {/* Primary CTA Pair matching Roavia reference */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openBookingModal()}
                  className="px-7 py-3.5 rounded-full bg-[#8CC63F] hover:bg-[#9BD34F] text-[#0E1F14] font-display text-sm sm:text-base font-bold transition-colors shadow-lg cursor-pointer whitespace-nowrap"
                >
                  {t.bookNow}
                </button>
                <button
                  type="button"
                  aria-label="Open booking request form"
                  onClick={() => openBookingModal()}
                  className="h-12 w-12 rounded-full bg-white hover:bg-[#E9F5D8] text-[#0E1F14] flex items-center justify-center transition-colors shadow-lg cursor-pointer"
                >
                  <ArrowUpRight className="h-5 w-5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => navigate('/flights')}
                className="px-6 py-3.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/30 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.searchFlights}
              </button>
            </div>
          </div>

          {/* Bottom Trust & Stats Row inside Hero Frame */}
          <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-8 w-8 rounded-full bg-white p-0.5 overflow-hidden border border-white/40">
                  <img
                    src={BUSINESS_INFO.logoUrl}
                    alt="V Travel emblem"
                    className="h-full w-full object-contain"
                  />
                </span>
                <span className="h-px w-6 bg-white/50" aria-hidden="true" />
                <div className="flex items-center gap-0.5 text-[#8CC63F]">
                  <Star className="h-4 w-4 fill-[#8CC63F]" />
                  <Star className="h-4 w-4 fill-[#8CC63F]" />
                  <Star className="h-4 w-4 fill-[#8CC63F]" />
                  <Star className="h-4 w-4 fill-[#8CC63F]" />
                  <Star className="h-4 w-4 fill-[#8CC63F]" />
                </div>
              </div>
              <p className="text-xs sm:text-sm font-medium text-white/90">{t.trustedBy}</p>
            </div>

            <div className="rounded-2xl bg-[#0E1F14]/75 backdrop-blur-md border border-white/25 px-5 py-3.5 text-left sm:text-right">
              <p className="font-display text-2xl font-extrabold text-white font-mono-tabular">
                {t.customersCount}
              </p>
              <p className="text-xs text-[#8CC63F] font-medium">
                CMH Chowk, Gamba Skardu · Open until 8:30 PM
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FLIGHT SEARCH & MULTI-CURRENCY UTILITY BAR */}
      <section className="relative z-20 -mt-5 mx-auto max-w-[1240px] px-4 sm:px-8">
        <div className="rounded-3xl bg-white border border-[#E2EAE3] shadow-xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2EAE3] pb-3.5">
            <div className="flex items-center gap-2">
              {(['round-trip', 'one-way'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setQuickTrip(mode)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    quickTrip === mode
                      ? 'bg-[#0E1F14] text-white'
                      : 'bg-[#F3F6F3] text-[#4A5D50] hover:text-[#0E1F14]'
                  }`}
                >
                  {mode === 'round-trip' ? 'Round-Trip' : 'One-Way'}
                </button>
              ))}
            </div>

            {/* International Currency & Language Switcher */}
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-[#1B7031]" />
              <select
                aria-label="Preferred currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="rounded-lg border border-[#D4DFD5] bg-[#F7F9F7] px-2.5 py-1 text-xs font-semibold text-[#0E1F14] cursor-pointer"
              >
                {Object.values(CURRENCIES).map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code}
                  </option>
                ))}
              </select>
              <select
                aria-label="Preferred language"
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="rounded-lg border border-[#D4DFD5] bg-[#F7F9F7] px-2.5 py-1 text-xs font-semibold text-[#0E1F14] cursor-pointer"
              >
                <option value="en">EN</option>
                <option value="ur">اردو</option>
                <option value="ar">العربية</option>
              </select>
            </div>
          </div>

          <form
            onSubmit={handleQuickFlightSearch}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end"
          >
            <div className="lg:col-span-3">
              <label className="block text-xs font-semibold text-[#4A5D50] mb-1">From</label>
              <select
                value={quickFrom}
                onChange={(e) => setQuickFrom(e.target.value)}
                className="w-full rounded-xl border border-[#D4DFD5] bg-[#F7F9F7] px-3.5 py-2.5 text-sm font-medium text-[#0E1F14] focus:outline-none focus:ring-2 focus:ring-[#1B7031]"
              >
                {AIRPORTS.map((a) => (
                  <option key={a.code} value={a.code}>
                    {a.city} ({a.code})
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3">
              <label className="block text-xs font-semibold text-[#4A5D50] mb-1">To</label>
              <select
                value={quickTo}
                onChange={(e) => setQuickTo(e.target.value)}
                className="w-full rounded-xl border border-[#D4DFD5] bg-[#F7F9F7] px-3.5 py-2.5 text-sm font-medium text-[#0E1F14] focus:outline-none focus:ring-2 focus:ring-[#1B7031]"
              >
                {AIRPORTS.map((a) => (
                  <option key={a.code} value={a.code}>
                    {a.city} ({a.code})
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold text-[#4A5D50] mb-1">Departure</label>
              <input
                type="date"
                value={quickDate}
                onChange={(e) => setQuickDate(e.target.value)}
                className="w-full rounded-xl border border-[#D4DFD5] bg-[#F7F9F7] px-3 py-2.5 text-sm font-mono-tabular text-[#0E1F14] focus:outline-none focus:ring-2 focus:ring-[#1B7031]"
              />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold text-[#4A5D50] mb-1">Travelers</label>
              <select
                value={quickPax}
                onChange={(e) => setQuickPax(Number(e.target.value))}
                className="w-full rounded-xl border border-[#D4DFD5] bg-[#F7F9F7] px-3 py-2.5 text-sm font-medium text-[#0E1F14] focus:outline-none focus:ring-2 focus:ring-[#1B7031]"
              >
                {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'Passenger' : 'Passengers'}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#1B7031] hover:bg-[#124C21] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plane className="h-4 w-4" />
                {t.searchFlights}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* 3. POPULAR SKARDU & KARAKORAM DESTINATIONS */}
      <section className="mx-auto max-w-[1240px] px-4 sm:px-8 py-16 sm:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1B7031] mb-2">
              Curated Northern Expeditions
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold text-[#0E1F14] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Signature Skardu &amp; Gilgit-Baltistan Journeys
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/packages')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#D4DFD5] bg-white hover:border-[#1B7031] text-sm font-semibold text-[#0E1F14] transition-colors self-start cursor-pointer whitespace-nowrap"
          >
            {t.explorePackages}
            <ArrowUpRight className="h-4 w-4 text-[#1B7031]" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
          {TOUR_PACKAGES.map((pkg, idx) => {
            const wide = idx === 0 || idx === 3;
            return (
              <article
                key={pkg.id}
                className={`${
                  wide ? 'lg:col-span-7' : 'lg:col-span-5'
                } group rounded-3xl bg-white border border-[#E2EAE3] overflow-hidden flex flex-col justify-between transition-shadow hover:shadow-lg`}
              >
                <div className="relative h-64 sm:h-72 overflow-hidden bg-[#13291B]">
                  <img
                    src={pkg.image}
                    alt={pkg.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E1F14]/75 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3">
                    <div className="text-white">
                      <p className="text-xs text-[#8CC63F] font-medium">
                        {pkg.region} · {pkg.duration}
                      </p>
                      <h3 className="font-display text-xl font-bold leading-snug">{pkg.title}</h3>
                    </div>
                  </div>
                </div>

                <div className="p-5 sm:p-6 flex flex-col justify-between flex-1 gap-4">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A5D50]">
                      <span>Season: {pkg.bestSeason}</span>
                      <span aria-hidden="true">·</span>
                      <span>{pkg.groupSize}</span>
                    </div>
                    <p className="text-sm text-[#2A3F30] leading-relaxed">{pkg.summary}</p>
                  </div>

                  <div className="flex items-center justify-between gap-4 pt-3 border-t border-[#E2EAE3]">
                    <div>
                      <span className="text-xs text-[#4A5D50] block">Indicative from</span>
                      <span className="font-display text-lg font-bold text-[#0E1F14] font-mono-tabular">
                        {formatPrice(pkg.startingPKR)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        openBookingModal({
                          bookingType: 'package',
                          packageName: pkg.title,
                        })
                      }
                      className="px-5 py-2.5 rounded-full bg-[#1B7031] hover:bg-[#124C21] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Inquire / Book
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. SERVICES & WHY CHOOSE V TRAVEL (WITH ADJACENT PROOF) */}
      <section className="bg-[#0E1F14] text-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8CC63F]">
                Why Choose V Travel &amp; Tours
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl font-bold leading-tight"
                style={{ textWrap: 'balance' }}
              >
                Licensed Skardu Expertise for Every Mile of Your Journey
              </h2>
              <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                Mountain flights into Skardu (KDU) require local foresight. Operating from CMH Chowk
                in Gamba Skardu, our licensed ticketing and tour specialists coordinate air routes,
                weather rebookings, and overland 4x4 logistics under one accountable roof.
              </p>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                  <Award className="h-5 w-5 text-[#8CC63F] mb-2" />
                  <p className="font-display text-lg font-bold">GB Licensed</p>
                  <p className="text-xs text-white/70 mt-0.5">
                    Gilgit-Baltistan Tourism Department listed operator
                  </p>
                </div>
                <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                  <Star className="h-5 w-5 text-[#8CC63F] mb-2" />
                  <p className="font-display text-lg font-bold font-mono-tabular">5.0 / 5.0</p>
                  <p className="text-xs text-white/70 mt-0.5">
                    Verified Google rating from real travelers
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  num: '01.',
                  title: 'Domestic & International Ticketing',
                  desc: 'Reservation requests across ISB, LHE, KHI, KDU, DXB, JED, RUH, and global routes with transparent fare checks.',
                },
                {
                  num: '02.',
                  title: 'Skardu Weather Disruption Support',
                  desc: 'Proactive morning flight monitoring and rapid re-accommodation if mountain visibility shifts your KDU schedule.',
                },
                {
                  num: '03.',
                  title: 'Private 4x4 & Valley Stays',
                  desc: 'Vetted Balti drivers, comfortable Kachura and Shigar hotels, and safe Deosai plateau excursions.',
                },
                {
                  num: '04.',
                  title: 'AI + Human Desk Verification',
                  desc: 'Instant itinerary guidance paired with real human desk confirmation from our CMH Chowk office until 8:30 PM PKT.',
                },
              ].map((svc) => (
                <div
                  key={svc.num}
                  className="rounded-2xl bg-[#13291B] border border-white/10 p-6 space-y-2.5"
                >
                  <span className="font-mono-tabular text-xs font-bold text-[#8CC63F]">
                    {svc.num}
                  </span>
                  <h3 className="font-display text-lg font-bold text-white">{svc.title}</h3>
                  <p className="text-sm text-white/75 leading-relaxed">{svc.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. HOW THE BOOKING PROCESS WORKS */}
      <section className="mx-auto max-w-[1240px] px-4 sm:px-8 py-16 sm:py-20">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#1B7031] mb-2">
            Transparent Reservation Workflow
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0E1F14] tracking-tight">
            How Your Booking Works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: '01. Submit Your Route or Tour',
              icon: Compass,
              desc: 'Use our Flight Corridor search, choose seat preferences, or pick a curated Skardu package and send your request online or via WhatsApp.',
            },
            {
              step: '02. Live Desk Verification',
              icon: ShieldCheck,
              desc: 'Our CMH Chowk ticketing specialists check live airline inventory, baggage rules, and weather buffers before locking any fare.',
            },
            {
              step: '03. Confirmed E-Ticket & Ground Support',
              icon: Calendar,
              desc: 'Receive your verified ticket or itinerary with dedicated phone and WhatsApp assistance throughout your stay in Gilgit-Baltistan.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-3xl bg-white border border-[#E2EAE3] p-6 sm:p-7 space-y-3"
              >
                <div className="h-11 w-11 rounded-2xl bg-[#E9F5D8] text-[#1B7031] flex items-center justify-center">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#0E1F14]">{item.step}</h3>
                <p className="text-sm text-[#4A5D50] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. TESTIMONIALS & GOOGLE RATING */}
      <section className="bg-white border-y border-[#E2EAE3] py-16 sm:py-20">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1B7031] mb-2">
                Traveler Feedback
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0E1F14] tracking-tight">
                Rated 5.0 / 5 by Real Travelers
              </h2>
            </div>
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0E1F14]">
              <Users className="h-4 w-4 text-[#1B7031]" />
              <span>Google Rating 5.0/5 · Verified Skardu Agency</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((rev) => (
              <blockquote
                key={rev.id}
                className="rounded-3xl bg-[#F7F9F7] border border-[#E2EAE3] p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-[#1B7031]">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-[#1B7031]" />
                    ))}
                  </div>
                  <p className="text-sm text-[#1E3325] leading-relaxed">“{rev.quote}”</p>
                </div>
                <footer className="pt-3 border-t border-[#E2EAE3] space-y-1">
                  <p className="font-display text-sm font-bold text-[#0E1F14]">{rev.name}</p>
                  <p className="text-xs text-[#4A5D50]">
                    {rev.role} · {rev.route}
                  </p>
                  <p className="text-xs font-semibold text-[#1B7031] flex items-center gap-1.5 pt-1">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    {rev.outcome}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 7. SKARDU OFFICE & DIRECT CONTACT STRIP */}
      <section className="mx-auto max-w-[1240px] px-4 sm:px-8 py-16">
        <div className="rounded-3xl bg-[#0E1F14] text-white p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8CC63F]">
              Visit or Call Our Skardu Desk
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              Ready to Book Your Flight or Karakoram Tour?
            </h2>
            <p className="text-sm text-white/80 flex items-start gap-2 max-w-xl">
              <MapPin className="h-4 w-4 text-[#8CC63F] shrink-0 mt-0.5" />
              <span>{BUSINESS_INFO.address}</span>
            </p>
            <p className="text-xs text-white/65">{BUSINESS_INFO.hoursNote}</p>
          </div>

          <div className="lg:col-span-5 flex flex-wrap gap-3 lg:justify-end">
            <a
              href={BUSINESS_INFO.phonePrimaryHref}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white text-[#0E1F14] hover:bg-[#E9F5D8] text-sm font-semibold transition-colors font-mono-tabular"
            >
              {BUSINESS_INFO.phonePrimary}
            </a>
            <a
              href={buildWhatsAppBookingLink('Assalam-o-Alaikum V Travel & Tours Skardu! I would like to book a flight or tour.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#8CC63F] hover:bg-[#9BD34F] text-[#0E1F14] text-sm font-bold transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Desk
            </a>
            <a
              href={BUSINESS_INFO.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="V Travel & Tours Skardu Facebook"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm font-medium transition-colors"
            >
              <Facebook className="h-4 w-4 text-[#8CC63F]" />
              Facebook
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
