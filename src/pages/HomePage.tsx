import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar as CalendarIcon,
  Facebook,
  MapPin,
  Phone,
  Plane,
  Star,
} from 'lucide-react';
import { motion } from 'motion/react';
import { WhatsAppIcon } from '../components/BrandIcons';
import { Navbar } from '../components/Navbar';
import { useApp } from '../context/AppContext';
import {
  ASSETS,
  BUSINESS_INFO,
  TESTIMONIALS,
  TOUR_PACKAGES,
} from '../data/travelData';
import { buildWhatsAppBookingLink } from '../services/flightProvider';

const FEATURED_SLIDES = [
  {
    id: 'slide-shangrila',
    category: 'Multi-Day · Skardu',
    title: 'Shangrila & Kachura Lakes — 4 Days',
    image: ASSETS.shangrilaLake,
    packageName: 'Skardu Valley & Kachura Lakes Escape',
  },
  {
    id: 'slide-deosai',
    category: 'Highland Safari',
    title: 'Deosai Plains & Sheosar — 6 Days',
    image: ASSETS.deosaiPlains,
    packageName: 'Deosai Plains & Shigar Heritage Circuit',
  },
  {
    id: 'slide-shigar',
    category: 'Cultural Heritage',
    title: 'Shigar & Khaplu Retreat — 5 Days',
    image: ASSETS.shigarFort,
    packageName: 'Shigar & Khaplu Royal Balti Retreat',
  },
  {
    id: 'slide-hunza',
    category: 'Adventure · Karakoram',
    title: 'Skardu, Attabad & Hunza — 7 Days',
    image: ASSETS.attabadHunza,
    packageName: 'Grand Skardu & Hunza Karakoram Expedition',
  },
  {
    id: 'slide-flights',
    category: 'Air & Land Bundle',
    title: 'Islamabad to Skardu Flight + Stay',
    image: ASSETS.flightMountains,
    packageName: 'Custom Skardu / Gilgit-Baltistan Itinerary',
  },
];

const QUICK_DESTINATIONS = [
  {
    title: 'Shangrila Lake',
    packageName: 'Skardu Valley & Kachura Lakes Escape',
    image: ASSETS.shangrilaLake,
  },
  {
    title: 'Deosai Plains',
    packageName: 'Deosai Plains & Shigar Heritage Circuit',
    image: ASSETS.deosaiPlains,
  },
  {
    title: 'Shigar Valley',
    packageName: 'Shigar & Khaplu Royal Balti Retreat',
    image: ASSETS.shigarFort,
  },
  {
    title: 'Attabad & Hunza',
    packageName: 'Grand Skardu & Hunza Karakoram Expedition',
    image: ASSETS.attabadHunza,
  },
];

const STAGGERED_SERVICES = [
  {
    title: 'Airline Ticketing',
    image: ASSETS.flightMountains,
    heightClass: 'h-48 sm:h-60 lg:h-64',
    action: 'flights' as const,
  },
  {
    title: 'Kachura Resorts',
    image: ASSETS.shangrilaLake,
    heightClass: 'h-56 sm:h-72 lg:h-80',
    action: 'packages' as const,
  },
  {
    title: 'Skardu Expeditions',
    image: ASSETS.heroKarakoram,
    heightClass: 'h-64 sm:h-80 lg:h-[370px]',
    action: 'packages' as const,
  },
  {
    title: 'Deosai 4x4 Trips',
    image: ASSETS.deosaiPlains,
    heightClass: 'h-56 sm:h-72 lg:h-80',
    action: 'packages' as const,
  },
  {
    title: 'Shigar Heritage',
    image: ASSETS.shigarFort,
    heightClass: 'h-48 sm:h-60 lg:h-64',
    action: 'packages' as const,
  },
];

const EXTRA_REVIEWS = [
  ...TESTIMONIALS,
  {
    id: 'rev-4',
    name: 'Kamran & Sana Malik',
    role: 'Karachi, Pakistan',
    route: 'KHI ↔ KDU + Kachura Escape',
    rating: 5,
    quote:
      'From flight selection to our lakeside resort check-in, everything was calm and well-organized. The team checked on our return weather window proactively.',
    outcome: 'Seamless Karachi–Skardu family trip',
  },
];

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function HomePage() {
  const { navigate, openBookingModal, t } = useApp();

  // Interactive Destination Trio & Calendar state
  const [destOffset, setDestOffset] = useState(0);
  const [selectedDestIdx, setSelectedDestIdx] = useState(0);

  const today = new Date();
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());
  const [depDay, setDepDay] = useState<number>(Math.min(22, 28));
  const [retDay, setRetDay] = useState<number>(Math.min(25, 28));

  // Carousel refs
  const expTrackRef = useRef<HTMLDivElement>(null);
  const revTrackRef = useRef<HTMLDivElement>(null);

  const calendarGrid = useMemo(() => {
    const firstWeekday = new Date(calYear, calMonth, 1).getDay();
    const mondayOffset = (firstWeekday + 6) % 7;
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const cells: (number | null)[] = [];
    for (let i = 0; i < mondayOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [calYear, calMonth]);

  const handleDayClick = (day: number) => {
    if (day < depDay || (depDay && retDay && depDay !== retDay)) {
      setDepDay(day);
      setRetDay(day);
    } else {
      setRetDay(day);
    }
  };

  const shiftMonth = (delta: number) => {
    const next = new Date(calYear, calMonth + delta, 1);
    setCalYear(next.getFullYear());
    setCalMonth(next.getMonth());
  };

  const formatIsoDate = (day: number) => {
    const mm = String(calMonth + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    return `${calYear}-${mm}-${dd}`;
  };

  const visibleDestinations = useMemo(() => {
    const out = [];
    for (let i = 0; i < 3; i++) {
      out.push(QUICK_DESTINATIONS[(destOffset + i) % QUICK_DESTINATIONS.length]);
    }
    return out;
  }, [destOffset]);

  const activeDestination =
    visibleDestinations[selectedDestIdx] ?? visibleDestinations[0];

  const scrollTrack = (ref: React.RefObject<HTMLDivElement | null>, dir: -1 | 1) => {
    if (!ref.current) return;
    ref.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  return (
    <div dir={t.dir} className="min-h-screen bg-[#F7F9F7]">
      {/* 1. GLASS-FRAMED HERO WITH GREEN CIRCULAR HIGHLIGHT */}
      <section className="relative w-full bg-[#0E1F14] px-2.5 sm:px-6 lg:px-10 pt-2.5 sm:pt-6 pb-10 overflow-hidden">
        <img
          src={ASSETS.heroKarakoram}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-35 blur-md scale-105 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0E1F14]/70 via-[#0E1F14]/45 to-[#0E1F14]/90 pointer-events-none" />

        <div className="relative mx-auto max-w-[1320px] rounded-[22px] sm:rounded-[28px] border border-white/35 sm:border-2 overflow-hidden shadow-2xl min-h-[560px] sm:min-h-[630px] lg:min-h-[670px] flex flex-col justify-between p-3 sm:p-7">
          <img
            src={ASSETS.heroKarakoram}
            alt="Traveler standing on a dramatic rocky ridge overlooking Skardu Valley and Karakoram peaks"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E1F14]/90 via-[#0E1F14]/40 to-[#0E1F14]/45" />

          {/* Top Bar */}
          <Navbar variant="hero" />

          {/* Hero Split Content + Circular Green Ring */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 my-auto py-8 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            {/* Main Typography & CTAs */}
            <div className="lg:col-span-7 text-center lg:text-left px-1">
              <p className="font-script text-4xl sm:text-6xl lg:text-7xl font-bold text-[#8CC63F] -mb-2 sm:-mb-4 relative z-20 drop-shadow-[0_4px_16px_rgba(0,0,0,0.45)]">
                {t.heroScript}
              </p>
              <h1
                className="font-display text-[2.2rem] sm:text-6xl lg:text-[4.25rem] font-extrabold uppercase tracking-tight text-white leading-[0.98] drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)]"
                style={{ textWrap: 'balance' }}
              >
                {t.heroTitle}
              </h1>
              <p className="mt-4 text-xs sm:text-base text-white/90 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                {t.heroSubtitle}
              </p>

              <div className="mt-6 sm:mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-2.5 sm:gap-3">
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openBookingModal()}
                    className="px-6 sm:px-7 py-3 sm:py-3.5 rounded-full bg-[#8CC63F] hover:bg-[#9BD34F] text-[#0E1F14] font-display text-sm sm:text-base font-bold transition-colors shadow-lg cursor-pointer whitespace-nowrap"
                  >
                    {t.bookNow}
                  </button>
                  <button
                    type="button"
                    aria-label="Open booking request form"
                    onClick={() => openBookingModal()}
                    className="h-11 w-11 sm:h-12 sm:w-12 rounded-full bg-white hover:bg-[#E9F5D8] text-[#0E1F14] flex items-center justify-center transition-colors shadow-lg cursor-pointer"
                  >
                    <ArrowUpRight className="h-5 w-5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/flights')}
                  className="inline-flex items-center gap-2 px-5 sm:px-6 py-3 sm:py-3.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/30 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plane className="h-4 w-4 text-[#8CC63F]" />
                  {t.searchFlights}
                </button>
              </div>
            </div>

            {/* Circular Highlight Image with Dark-Green & Lime Glow Ring (from reference) */}
            <div className="lg:col-span-5 flex flex-col items-center lg:items-end justify-center">
              <div className="relative flex items-center">
                {/* Radiating 3 callout points along the left arc */}
                <div className="hidden sm:flex flex-col justify-between h-44 pr-4 text-right text-xs font-medium text-white/95">
                  <div className="flex items-center justify-end gap-2">
                    <span>Scenic Routes</span>
                    <span className="h-2.5 w-2.5 rounded-full bg-[#8CC63F] ring-4 ring-[#1B7031]/50" />
                  </div>
                  <div className="flex items-center justify-end gap-2 -mr-2">
                    <span>GB Licensed</span>
                    <span className="h-2.5 w-2.5 rounded-full bg-white ring-4 ring-[#1B7031]/60" />
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <span>Direct Desk</span>
                    <span className="h-2.5 w-2.5 rounded-full bg-[#8CC63F] ring-4 ring-[#1B7031]/50" />
                  </div>
                </div>

                {/* Circular Skardu Portrait with Dark-Green Orbital Ring */}
                <button
                  type="button"
                  onClick={() =>
                    openBookingModal({
                      bookingType: 'package',
                      packageName: TOUR_PACKAGES[0].title,
                    })
                  }
                  aria-label="Inquire about Kachura Lake Skardu trip"
                  className="group relative h-44 w-44 sm:h-60 sm:w-60 rounded-full p-2 bg-gradient-to-br from-[#1B7031] via-[#0E1F14] to-[#8CC63F]/80 shadow-[0_0_45px_rgba(27,112,49,0.7)] ring-2 ring-[#8CC63F]/60 cursor-pointer transition-transform duration-300 hover:scale-[1.03]"
                >
                  <div className="relative h-full w-full rounded-full overflow-hidden border-2 border-[#0E1F14]">
                    <img
                      src={ASSETS.shangrilaLake}
                      alt="Shangrila and Kachura Lake in Skardu"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0E1F14]/75 via-transparent to-transparent" />
                    <span className="absolute bottom-3 left-0 right-0 text-center text-[11px] font-semibold text-white">
                      Kachura · Skardu
                    </span>
                  </div>
                </button>
              </div>
            </div>
          </motion.div>

          {/* Bottom Trust & Location Strip */}
          <div className="relative z-10 flex flex-col sm:flex-row items-stretch sm:items-end justify-between gap-3 sm:gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center rounded-full bg-white/95 px-2.5 py-1 shadow-sm">
                  <img
                    src={BUSINESS_INFO.logoUrl}
                    alt="V Travel emblem"
                    className="h-5 w-auto object-contain"
                  />
                </span>
                <span className="h-px w-4 sm:w-6 bg-white/50" aria-hidden="true" />
                <div className="flex items-center gap-0.5 text-[#8CC63F]">
                  <Star className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-[#8CC63F]" />
                  <Star className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-[#8CC63F]" />
                  <Star className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-[#8CC63F]" />
                  <Star className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-[#8CC63F]" />
                  <Star className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-[#8CC63F]" />
                </div>
              </div>
              <p className="text-[11px] sm:text-sm font-medium text-white/90">{t.trustedBy}</p>
            </div>

            <div className="rounded-2xl bg-[#0E1F14]/80 backdrop-blur-md border border-white/25 px-4 py-2.5 sm:px-5 sm:py-3.5 flex sm:block items-center justify-between gap-2 sm:text-right">
              <p className="font-display text-lg sm:text-2xl font-extrabold text-white font-mono-tabular">
                {t.customersCount}
              </p>
              <p className="text-[11px] sm:text-xs text-[#8CC63F] font-medium">
                CMH Chowk, Gamba Skardu
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. DESTINATION TRIO + NATURAL CALENDAR AVAILABILITY SECTION (Screenshot 2) */}
      <section className="mx-auto max-w-[1240px] px-4 sm:px-8 py-14 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: 3 Destination Photo Cards + Headline + Booking CTA */}
          <div className="lg:col-span-7 space-y-6">
            <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
              {visibleDestinations.map((dest, idx) => {
                const active = idx === selectedDestIdx;
                return (
                  <button
                    key={dest.title}
                    type="button"
                    onClick={() => setSelectedDestIdx(idx)}
                    className={`group relative h-32 sm:h-44 rounded-2xl overflow-hidden text-left transition-all cursor-pointer border-2 ${
                      active
                        ? 'border-[#1B7031] ring-2 ring-[#8CC63F]/60 shadow-md'
                        : 'border-transparent hover:border-[#8CC63F]'
                    }`}
                  >
                    <img
                      src={dest.image}
                      alt={dest.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0E1F14]/85 via-[#0E1F14]/20 to-transparent" />
                    <span className="absolute top-2.5 left-2.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold text-[#0E1F14]">
                      Inquire
                    </span>
                    <span className="absolute bottom-2.5 left-2.5 right-2.5 font-display text-xs sm:text-sm font-bold text-white leading-tight">
                      {dest.title}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2.5 max-w-md">
                <h2
                  className="font-display text-2xl sm:text-4xl font-bold text-[#0E1F14] tracking-tight leading-tight"
                  style={{ textWrap: 'balance' }}
                >
                  Choose the Best Route for Your Skardu Trip!
                </h2>
                <p className="text-sm text-[#4A5D50] leading-relaxed">
                  Select a destination and pick your travel dates on the calendar to request live
                  flight or tour availability directly from our CMH Chowk desk.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  aria-label="Previous destinations"
                  onClick={() => setDestOffset((p) => (p - 1 + QUICK_DESTINATIONS.length) % QUICK_DESTINATIONS.length)}
                  className="h-10 w-10 rounded-full border border-[#D4DFD5] bg-white hover:border-[#1B7031] text-[#0E1F14] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next destinations"
                  onClick={() => setDestOffset((p) => (p + 1) % QUICK_DESTINATIONS.length)}
                  className="h-10 w-10 rounded-full border border-[#D4DFD5] bg-white hover:border-[#1B7031] text-[#0E1F14] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  openBookingModal({
                    bookingType: 'bundle',
                    packageName: activeDestination.packageName,
                    departureDate: formatIsoDate(depDay),
                    returnDate: formatIsoDate(retDay),
                  })
                }
                className="inline-flex items-center gap-2.5 pl-5 pr-2 py-2 rounded-full bg-[#0E1F14] hover:bg-[#1B7031] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <span>Inquire: {activeDestination.title}</span>
                <span className="h-8 w-8 rounded-full bg-[#8CC63F] text-[#0E1F14] flex items-center justify-center">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/flights')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#D4DFD5] bg-white hover:border-[#1B7031] text-xs sm:text-sm font-semibold text-[#0E1F14] transition-colors cursor-pointer"
              >
                <Plane className="h-4 w-4 text-[#1B7031]" />
                Flight Corridors
              </button>
            </div>
          </div>

          {/* Right: Interactive Monthly Availability Calendar */}
          <div className="lg:col-span-5 space-y-4">
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0E1F14]">
              Check Your Travel Dates on This Calendar
            </h3>

            <div className="rounded-3xl bg-white border border-[#E2EAE3] shadow-sm p-5 space-y-4">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() => shiftMonth(-1)}
                  className="h-8 w-8 rounded-full hover:bg-[#F3F6F3] flex items-center justify-center text-[#0E1F14] cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <span className="font-display text-sm font-bold text-[#0E1F14]">
                  {MONTH_NAMES[calMonth]} {calYear}
                </span>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() => shiftMonth(1)}
                  className="h-8 w-8 rounded-full hover:bg-[#F3F6F3] flex items-center justify-center text-[#0E1F14] cursor-pointer"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-[#4A5D50]">
                {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, idx) => (
                  <span key={idx} className="py-1">
                    {d}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1 text-center">
                {calendarGrid.map((day, idx) => {
                  if (!day) return <span key={`empty-${idx}`} />;
                  const inRange = day >= depDay && day <= retDay;
                  const isEndpoint = day === depDay || day === retDay;
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => handleDayClick(day)}
                      className={`h-9 w-9 mx-auto rounded-full text-xs font-mono-tabular font-semibold transition-colors cursor-pointer ${
                        isEndpoint
                          ? 'bg-[#8CC63F] text-[#0E1F14] font-bold shadow-sm'
                          : inRange
                            ? 'bg-[#E9F5D8] text-[#124C21]'
                            : 'text-[#0E1F14] hover:bg-[#F3F6F3]'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-[#E2EAE3] flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs text-[#4A5D50] font-mono-tabular">
                  <CalendarIcon className="h-3.5 w-3.5 text-[#1B7031]" />
                  {formatIsoDate(depDay)} → {formatIsoDate(retDay)}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    openBookingModal({
                      bookingType: 'flight',
                      departureDate: formatIsoDate(depDay),
                      returnDate: formatIsoDate(retDay),
                    })
                  }
                  className="px-4 py-2 rounded-full bg-[#1B7031] hover:bg-[#124C21] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  Check Availability
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. HAND-PICKED FEATURED EXPERIENCES CAROUSEL (Exact Screenshot 1, NO PRICING) */}
      <section className="py-12 sm:py-16 bg-white border-y border-[#E2EAE3] overflow-hidden">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#1B7031] mb-1">
                HAND-PICKED
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#0E1F14] tracking-tight">
                Featured experiences
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Slide experiences left"
                  onClick={() => scrollTrack(expTrackRef, -1)}
                  className="h-9 w-9 rounded-full border border-[#D4DFD5] bg-white hover:border-[#1B7031] text-[#0E1F14] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Slide experiences right"
                  onClick={() => scrollTrack(expTrackRef, 1)}
                  className="h-9 w-9 rounded-full border border-[#D4DFD5] bg-white hover:border-[#1B7031] text-[#0E1F14] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => navigate('/packages')}
                className="text-sm font-semibold text-[#1B7031] hover:text-[#124C21] transition-colors cursor-pointer whitespace-nowrap"
              >
                Browse all →
              </button>
            </div>
          </div>

          {/* Smooth Horizontal Slider with Subtle Edge Fades matching Screenshot 1 */}
          <div className="relative">
            <div
              aria-hidden="true"
              className="hidden lg:block pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-white to-transparent z-10"
            />
            <div
              aria-hidden="true"
              className="hidden lg:block pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white to-transparent z-10"
            />

            <div
              ref={expTrackRef}
              className="flex gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-3 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {FEATURED_SLIDES.map((item) => (
                <article
                  key={item.id}
                  onClick={() =>
                    openBookingModal({
                      bookingType: 'package',
                      packageName: item.packageName,
                    })
                  }
                  className="snap-start shrink-0 w-[275px] sm:w-[300px] rounded-2xl bg-white border border-[#E2EAE3] overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group flex flex-col justify-between"
                >
                  <div className="h-48 sm:h-52 overflow-hidden bg-[#0E1F14]">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4 sm:p-5 space-y-2">
                    <p className="text-xs text-[#4A5D50]">{item.category}</p>
                    <h3 className="font-display text-base sm:text-lg font-bold text-[#0E1F14] leading-snug">
                      {item.title}
                    </h3>
                    <span className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-[#1B7031] group-hover:translate-x-0.5 transition-transform">
                      Inquire for Availability →
                    </span>
                  </div>
                </article>
              ))}
            </div>

            {/* Mobile Left/Right Controls */}
            <div className="flex sm:hidden items-center justify-end gap-2 mt-2">
              <button
                type="button"
                aria-label="Slide experiences left"
                onClick={() => scrollTrack(expTrackRef, -1)}
                className="h-9 w-9 rounded-full border border-[#D4DFD5] bg-white text-[#0E1F14] flex items-center justify-center cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Slide experiences right"
                onClick={() => scrollTrack(expTrackRef, 1)}
                className="h-9 w-9 rounded-full border border-[#D4DFD5] bg-white text-[#0E1F14] flex items-center justify-center cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. LICENSED SERVICES: 5-CARD STAGGERED VISUAL ARCH (Screenshot 2 Middle) */}
      <section className="mx-auto max-w-[1240px] px-4 sm:px-8 py-16 sm:py-20 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
          <div className="md:col-span-5">
            <p className="text-sm text-[#4A5D50] leading-relaxed max-w-sm">
              Licensed by the Gilgit-Baltistan Tourism Department — trusted ticketing, Skardu
              airport coordination, and local mountain hospitality from CMH Chowk.
            </p>
          </div>
          <div className="md:col-span-7 md:text-right">
            <h2
              className="font-display text-3xl sm:text-5xl font-bold text-[#0E1F14] tracking-tight leading-tight"
              style={{ textWrap: 'balance' }}
            >
              V Travel &amp; Tours Licensed Services
            </h2>
          </div>
        </div>

        {/* 5 Staggered Visual Arch Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 items-center">
          {STAGGERED_SERVICES.map((card, idx) => (
            <button
              key={card.title}
              type="button"
              onClick={() =>
                card.action === 'flights' ? navigate('/flights') : navigate('/packages')
              }
              className={`group relative ${card.heightClass} ${
                idx === 4 ? 'col-span-2 sm:col-span-1' : ''
              } rounded-3xl overflow-hidden text-left shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer`}
            >
              <img
                src={card.image}
                alt={card.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E1F14]/85 via-transparent to-transparent" />
              <span className="absolute bottom-4 left-4 right-4 font-display text-sm sm:text-base font-bold text-white">
                {card.title}
              </span>
            </button>
          ))}
        </div>

        <div className="text-center">
          <button
            type="button"
            onClick={() => openBookingModal()}
            className="px-7 py-3 rounded-full border border-[#D4DFD5] bg-white hover:border-[#1B7031] hover:bg-[#E9F5D8] text-sm font-semibold text-[#0E1F14] transition-colors cursor-pointer"
          >
            Request Custom Booking
          </button>
        </div>
      </section>

      {/* 5. EXPERIENCE THE LOCAL CULTURE & SIGHTS (Screenshot 2 3-Column Photo Gallery) */}
      <section className="mx-auto max-w-[1240px] px-4 sm:px-8 pb-16 sm:pb-20 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <h2
            className="font-display text-3xl sm:text-4xl font-bold text-[#0E1F14] tracking-tight max-w-md"
            style={{ textWrap: 'balance' }}
          >
            Experience the Local Culture and Sights
          </h2>
          <div className="space-y-3 max-w-sm">
            <p className="text-sm text-[#4A5D50] leading-relaxed">
              From apricot orchards in Shigar to high-altitude lakes in Deosai, travel with local
              hosts who know every pass and season.
            </p>
            <button
              type="button"
              onClick={() => navigate('/about')}
              className="inline-flex items-center gap-2 pl-4 pr-2 py-1.5 rounded-full border border-[#D4DFD5] bg-white hover:border-[#1B7031] text-xs font-semibold text-[#0E1F14] transition-colors cursor-pointer"
            >
              <span>About V Travel Skardu</span>
              <span className="h-7 w-7 rounded-full bg-[#0E1F14] text-white flex items-center justify-center">
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
          <div className="md:col-span-4 rounded-3xl overflow-hidden min-h-[260px] md:min-h-[420px] bg-[#0E1F14]">
            <img
              src={ASSETS.shigarFort}
              alt="Historic stone and timber Shigar Fort in Skardu"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="md:col-span-4 grid grid-rows-2 gap-4">
            <div className="rounded-3xl overflow-hidden min-h-[190px] bg-[#0E1F14]">
              <img
                src={ASSETS.shangrilaLake}
                alt="Emerald waters of Kachura Lake"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="rounded-3xl overflow-hidden min-h-[190px] bg-[#0E1F14]">
              <img
                src={ASSETS.deosaiPlains}
                alt="Deosai National Park river and wildflowers"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
          <div className="md:col-span-4 rounded-3xl overflow-hidden min-h-[260px] md:min-h-[420px] bg-[#0E1F14]">
            <img
              src={ASSETS.attabadHunza}
              alt="Turquoise Attabad Lake and Karakoram peaks"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 6. THE WORDS OF OUR TRAVELERS (Screenshot 2 Tilted Review Cards) */}
      <section className="bg-white border-t border-[#E2EAE3] py-16 sm:py-20 overflow-hidden">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-8 space-y-10">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0E1F14] tracking-tight">
              The Words of Our Guests!
            </h2>
            <p className="text-sm text-[#4A5D50]">
              Rated 5.0/5 on Google — honest feedback from domestic and international travelers.
            </p>
          </div>

          <div
            ref={revTrackRef}
            className="flex gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory py-4 px-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {EXTRA_REVIEWS.map((rev, i) => {
              const tiltClass =
                i % 2 === 0
                  ? 'lg:-rotate-2 hover:rotate-0'
                  : 'lg:rotate-2 hover:rotate-0';
              return (
                <blockquote
                  key={rev.id}
                  className={`snap-start shrink-0 w-[280px] sm:w-[310px] rounded-3xl bg-[#F7F9F7] border border-[#E2EAE3] p-6 shadow-sm transition-transform duration-200 flex flex-col justify-between gap-5 ${tiltClass}`}
                >
                  <div className="space-y-3">
                    <p className="text-xs font-semibold text-[#1B7031]">{rev.role}</p>
                    <p className="text-sm text-[#1E3325] leading-relaxed">“{rev.quote}”</p>
                  </div>
                  <footer className="flex items-center gap-3 pt-2 border-t border-[#E2EAE3]">
                    <span className="h-9 w-9 rounded-full bg-[#1B7031] text-white font-display text-xs font-bold flex items-center justify-center shrink-0">
                      {rev.name
                        .split(' ')
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join('')}
                    </span>
                    <div>
                      <p className="font-display text-sm font-bold text-[#0E1F14]">{rev.name}</p>
                      <p className="text-[11px] text-[#4A5D50]">{rev.route}</p>
                    </div>
                  </footer>
                </blockquote>
              );
            })}
          </div>

          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              aria-label="Previous reviews"
              onClick={() => scrollTrack(revTrackRef, -1)}
              className="h-10 w-10 rounded-full border border-[#D4DFD5] bg-white hover:border-[#1B7031] text-[#0E1F14] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next reviews"
              onClick={() => scrollTrack(revTrackRef, 1)}
              className="h-10 w-10 rounded-full border border-[#D4DFD5] bg-white hover:border-[#1B7031] text-[#0E1F14] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 7. SKARDU DESK CONTACT BAR */}
      <section className="mx-auto max-w-[1240px] px-4 sm:px-8 py-14">
        <div className="rounded-3xl bg-[#0E1F14] text-white p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8CC63F]">
              CMH Chowk, Gamba Skardu
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              Plan Your Flights &amp; Skardu Tour With Our Team
            </h2>
            <p className="text-sm text-white/80 flex items-start gap-2">
              <MapPin className="h-4 w-4 text-[#8CC63F] shrink-0 mt-0.5" />
              <span>{BUSINESS_INFO.address}</span>
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-wrap gap-2.5 lg:justify-end">
            <a
              href={BUSINESS_INFO.phonePrimaryHref}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white text-[#0E1F14] hover:bg-[#E9F5D8] text-xs sm:text-sm font-semibold transition-colors font-mono-tabular"
            >
              <Phone className="h-4 w-4 text-[#1B7031]" />
              {BUSINESS_INFO.phonePrimary}
            </a>
            <a
              href={buildWhatsAppBookingLink('Assalam-o-Alaikum V Travel & Tours Skardu!')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs sm:text-sm font-bold transition-colors"
            >
              <WhatsAppIcon className="h-4 w-4" />
              WhatsApp
            </a>
            <a
              href={BUSINESS_INFO.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="V Travel & Tours Skardu Facebook"
              className="inline-flex items-center justify-center h-11 w-11 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <Facebook className="h-4 w-4 text-[#8CC63F]" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
