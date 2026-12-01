import React, { useState } from 'react';
import { Facebook, Globe, MapPin, Phone, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  BUSINESS_INFO,
  CURRENCIES,
  type AppRoute,
  type CurrencyCode,
  type LanguageCode,
} from '../data/travelData';
import { lookupBookingByRef } from '../services/flightProvider';

export function Footer() {
  const { navigate, currency, setCurrency, language, setLanguage, openBookingModal } = useApp();
  const [refInput, setRefInput] = useState('');
  const [lookupResult, setLookupResult] = useState<{
    status: string;
    route: string;
    departureDate: string;
    passengers: number;
  } | null>(null);
  const [lookupError, setLookupError] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refInput.trim()) return;
    setLookupLoading(true);
    setLookupError('');
    setLookupResult(null);
    try {
      const data = await lookupBookingByRef(refInput);
      setLookupResult(data);
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Reference not found.');
    } finally {
      setLookupLoading(false);
    }
  };

  const links: { label: string; to: AppRoute }[] = [
    { label: 'Home', to: '/' },
    { label: 'Flight Reservations', to: '/flights' },
    { label: 'Skardu Tour Packages', to: '/packages' },
    { label: 'About V Travel', to: '/about' },
    { label: 'Contact & Location', to: '/contact' },
  ];

  return (
    <footer className="bg-[#0E1F14] text-white border-t border-white/10">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white p-1.5 overflow-hidden shrink-0">
                <img
                  src={BUSINESS_INFO.logoUrl}
                  alt="V Travel & Tours Skardu official logo"
                  className="h-full w-full object-contain"
                />
              </span>
              <div>
                <p className="font-display text-lg font-bold tracking-tight text-white">
                  {BUSINESS_INFO.name}
                </p>
                <p className="text-xs text-[#8CC63F] font-medium">
                  {BUSINESS_INFO.licenseNote}
                </p>
              </div>
            </div>
            <p className="text-sm text-white/75 leading-relaxed max-w-sm">
              Your local airline ticketing desk and licensed Gilgit-Baltistan tour operator at CMH
              Chowk, Skardu — connecting travelers safely across Pakistan and international hubs.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={BUSINESS_INFO.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 text-xs font-medium text-white transition-colors"
              >
                <Facebook className="h-4 w-4 text-[#8CC63F]" />
                Facebook Page
              </a>
              <button
                type="button"
                onClick={() => openBookingModal()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#8CC63F] hover:bg-[#9BD34F] text-xs font-semibold text-[#0E1F14] transition-colors cursor-pointer"
              >
                Request Booking
              </button>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-display text-sm font-semibold text-white">Navigation</h3>
            <ul className="space-y-2.5">
              {links.map((l) => (
                <li key={l.to}>
                  <a
                    href={l.to}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(l.to);
                    }}
                    className="text-sm text-white/75 hover:text-[#8CC63F] transition-colors"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Office Contact */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-display text-sm font-semibold text-white">Skardu Office</h3>
            <div className="space-y-2.5 text-sm text-white/75">
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#8CC63F] shrink-0 mt-0.5" />
                <span>{BUSINESS_INFO.address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#8CC63F] shrink-0" />
                <a href={BUSINESS_INFO.phonePrimaryHref} className="hover:text-white font-mono-tabular">
                  {BUSINESS_INFO.phonePrimary}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#8CC63F] shrink-0" />
                <a href={BUSINESS_INFO.phoneSecondaryHref} className="hover:text-white font-mono-tabular">
                  {BUSINESS_INFO.phoneSecondary}
                </a>
              </div>
              <p className="text-xs text-white/60 pt-1">{BUSINESS_INFO.hoursNote}</p>
            </div>
          </div>

          {/* Currency, Language & Booking Status Lookup */}
          <div className="lg:col-span-3 space-y-4">
            <div className="space-y-2">
              <h3 className="font-display text-sm font-semibold text-white flex items-center gap-2">
                <Globe className="h-4 w-4 text-[#8CC63F]" />
                Currency &amp; Language
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <select
                  aria-label="Select currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  className="bg-white/10 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#8CC63F]"
                >
                  {Object.values(CURRENCIES).map((c) => (
                    <option key={c.code} value={c.code} className="text-[#0E1F14] bg-white">
                      {c.code} ({c.symbol.trim()})
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Select language"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                  className="bg-white/10 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#8CC63F]"
                >
                  <option value="en" className="text-[#0E1F14] bg-white">English</option>
                  <option value="ur" className="text-[#0E1F14] bg-white">اردو (Urdu)</option>
                  <option value="ar" className="text-[#0E1F14] bg-white">العربية (Arabic)</option>
                </select>
              </div>
            </div>

            <form onSubmit={handleLookup} className="space-y-2 pt-2 border-t border-white/10">
              <label htmlFor="ref-lookup" className="block text-xs font-medium text-white/80">
                Check Booking Request Status
              </label>
              <div className="flex gap-2">
                <input
                  id="ref-lookup"
                  type="text"
                  value={refInput}
                  onChange={(e) => setRefInput(e.target.value)}
                  placeholder="e.g. VTT-2026-A1B2C3"
                  className="w-full min-w-0 bg-white/10 border border-white/15 rounded-xl px-3 py-2 text-xs text-white placeholder:text-white/40 font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#8CC63F]"
                />
                <button
                  type="submit"
                  disabled={lookupLoading}
                  aria-label="Lookup booking reference"
                  className="px-3 py-2 rounded-xl bg-[#1B7031] hover:bg-[#8CC63F] hover:text-[#0E1F14] text-white transition-colors shrink-0 cursor-pointer"
                >
                  <Search className="h-4 w-4" />
                </button>
              </div>
              {lookupError && <p className="text-xs text-amber-300">{lookupError}</p>}
              {lookupResult && (
                <div className="rounded-xl bg-white/10 p-2.5 text-xs space-y-1">
                  <p className="font-semibold text-[#8CC63F]">{lookupResult.status}</p>
                  <p className="text-white/80">
                    {lookupResult.route} · {lookupResult.departureDate} ({lookupResult.passengers} pax)
                  </p>
                </div>
              )}
            </form>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>© {new Date().getFullYear()} V Travel &amp; Tours Skardu. All rights reserved.</p>
          <p>Google Rating {BUSINESS_INFO.googleRating}/5 · CMH Chowk, Gamba Skardu</p>
        </div>
      </div>
    </footer>
  );
}
