import { useState } from 'react';
import { Calendar, Check, ChevronDown, ChevronUp, MapPin, Users } from 'lucide-react';
import { WhatsAppIcon } from '../components/BrandIcons';
import { Navbar } from '../components/Navbar';
import { useApp } from '../context/AppContext';
import { ASSETS, CURRENCIES, TOUR_PACKAGES, type CurrencyCode } from '../data/travelData';
import { buildWhatsAppBookingLink } from '../services/flightProvider';

const REGIONS = ['All Packages', 'Skardu Valley', 'Deosai & Shigar', 'Karakoram Explorer'] as const;

export function PackagesPage() {
  const { formatPrice, currency, setCurrency, openBookingModal } = useApp();
  const [regionFilter, setRegionFilter] = useState<(typeof REGIONS)[number]>('All Packages');
  const [expandedId, setExpandedId] = useState<string | null>(TOUR_PACKAGES[0].id);

  const filtered =
    regionFilter === 'All Packages'
      ? TOUR_PACKAGES
      : TOUR_PACKAGES.filter((p) => p.region === regionFilter);

  return (
    <div className="min-h-screen bg-[#F7F9F7]">
      <Navbar variant="solid" />

      {/* Page Hero */}
      <section className="relative bg-[#0E1F14] text-white overflow-hidden">
        <img
          src={ASSETS.deosaiPlains}
          alt="Deosai National Park plateau in Skardu, Gilgit-Baltistan"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0E1F14]/95 via-[#0E1F14]/75 to-[#1B7031]/55" />
        <div className="relative mx-auto max-w-[1280px] px-4 sm:px-8 py-14 sm:py-16 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#8CC63F]">
            Gilgit-Baltistan Licensed Tour Operator
          </p>
          <h1
            className="font-display text-3xl sm:text-5xl font-bold tracking-tight max-w-3xl"
            style={{ textWrap: 'balance' }}
          >
            Skardu, Deosai &amp; Karakoram Tour Packages
          </h1>
          <p className="text-sm sm:text-base text-white/80 max-w-2xl leading-relaxed">
            Every itinerary is operated directly by our CMH Chowk Skardu team with private 4x4
            transport, vetted valley accommodations, and weather-flexible flight coordination.
          </p>
        </div>
      </section>

      {/* Filter & Currency Strip */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-8 pt-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2EAE3] pb-5">
          <div className="flex flex-wrap gap-2">
            {REGIONS.map((region) => (
              <button
                key={region}
                type="button"
                onClick={() => setRegionFilter(region)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  regionFilter === region
                    ? 'bg-[#0E1F14] text-white'
                    : 'bg-white border border-[#D4DFD5] text-[#2A3F30] hover:border-[#1B7031]'
                }`}
              >
                {region}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#4A5D50] font-medium">Estimate Currency:</span>
            <select
              aria-label="Package currency converter"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="rounded-lg border border-[#D4DFD5] bg-white px-3 py-1.5 text-xs font-semibold text-[#0E1F14]"
            >
              {Object.values(CURRENCIES).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Package Cards */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-8 py-10 pb-20 space-y-8">
        {filtered.map((pkg) => {
          const isExpanded = expandedId === pkg.id;
          return (
            <article
              key={pkg.id}
              className="rounded-3xl bg-white border border-[#E2EAE3] overflow-hidden shadow-sm"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-[340px] bg-[#0E1F14]">
                  <img
                    src={pkg.image}
                    alt={pkg.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E1F14]/70 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-5 text-white text-xs font-medium">
                    {pkg.region} · {pkg.duration}
                  </div>
                </div>

                <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#4A5D50]">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-[#1B7031]" />
                        {pkg.bestSeason}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-[#1B7031]" />
                        {pkg.groupSize}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#1B7031]" />
                        Skardu Airport (KDU) Pickup
                      </span>
                    </div>

                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0E1F14]">
                      {pkg.title}
                    </h2>

                    <p className="text-sm sm:text-base text-[#2A3F30] leading-relaxed">
                      {pkg.summary}
                    </p>

                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                      {pkg.highlights.map((h) => (
                        <li
                          key={h}
                          className="flex items-start gap-2 text-xs sm:text-sm text-[#1E3325]"
                        >
                          <Check className="h-4 w-4 text-[#1B7031] shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-[#E2EAE3] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="text-xs text-[#4A5D50] block">
                        Indicative Package Rate (per person, twin share)
                      </span>
                      <span className="font-display text-2xl font-bold text-[#0E1F14] font-mono-tabular">
                        {formatPrice(pkg.startingPKR)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : pkg.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#D4DFD5] text-xs font-semibold text-[#0E1F14] hover:border-[#1B7031] transition-colors cursor-pointer"
                      >
                        {isExpanded ? 'Hide Itinerary' : 'View Day-by-Day'}
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </button>

                      <a
                        href={buildWhatsAppBookingLink(
                          `Assalam-o-Alaikum V Travel & Tours Skardu! I am interested in the "${pkg.title}" (${pkg.duration}) package.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#1B7031] text-[#1B7031] hover:bg-[#E9F5D8] text-xs font-semibold transition-colors"
                      >
                        <WhatsAppIcon className="h-4 w-4" />
                        WhatsApp
                      </a>

                      <button
                        type="button"
                        onClick={() =>
                          openBookingModal({
                            bookingType: 'package',
                            packageName: pkg.title,
                          })
                        }
                        className="px-5 py-2.5 rounded-full bg-[#1B7031] hover:bg-[#124C21] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                      >
                        Request Package
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Expandable Day-by-Day Itinerary */}
              {isExpanded && (
                <div className="border-t border-[#E2EAE3] bg-[#F7F9F7] p-6 sm:p-8 space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {pkg.itinerary.map((step) => (
                      <div
                        key={step.day}
                        className="rounded-2xl bg-white border border-[#E2EAE3] p-4 space-y-1.5"
                      >
                        <span className="font-mono-tabular text-xs font-bold text-[#1B7031]">
                          {step.day}
                        </span>
                        <h3 className="font-display text-sm font-bold text-[#0E1F14]">
                          {step.title}
                        </h3>
                        <p className="text-xs text-[#4A5D50] leading-relaxed">{step.detail}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#2A3F30] pt-2">
                    <strong className="text-[#0E1F14]">Included:</strong>
                    {pkg.included.map((inc) => (
                      <span key={inc} className="inline-flex items-center gap-1">
                        <Check className="h-3.5 w-3.5 text-[#1B7031]" />
                        {inc}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </article>
          );
        })}

        {/* Custom Group / Corporate / Expedition CTA */}
        <div className="rounded-3xl bg-[#0E1F14] text-white p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-2xl font-bold">
              Need a Custom Family, Honeymoon, or K2 Base Camp Logistics Plan?
            </h2>
            <p className="text-sm text-white/75 leading-relaxed">
              Combine domestic flights into Skardu (KDU) with tailored hotel categories, private
              4x4 transport, and local Balti guides arranged from CMH Chowk.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              openBookingModal({
                bookingType: 'bundle',
                packageName: 'Custom Skardu / Gilgit-Baltistan Itinerary',
              })
            }
            className="px-6 py-3.5 rounded-full bg-[#8CC63F] hover:bg-[#9BD34F] text-[#0E1F14] text-sm font-bold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            Request Custom Itinerary
          </button>
        </div>
      </section>
    </div>
  );
}
