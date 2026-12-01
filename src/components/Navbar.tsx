import { useState } from 'react';
import { Globe, Menu, Phone, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  BUSINESS_INFO,
  CURRENCIES,
  type AppRoute,
  type CurrencyCode,
  type LanguageCode,
} from '../data/travelData';

interface NavbarProps {
  variant?: 'hero' | 'solid';
}

export function Navbar({ variant = 'solid' }: NavbarProps) {
  const { route, navigate, openBookingModal, currency, setCurrency, language, setLanguage, t } =
    useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { path: AppRoute; label: string }[] = [
    { path: '/', label: t.navHome },
    { path: '/flights', label: t.navFlights },
    { path: '/packages', label: t.navPackages },
    { path: '/about', label: t.navAbout },
    { path: '/contact', label: t.navContact },
  ];

  const handleNav = (to: AppRoute) => {
    setMobileOpen(false);
    navigate(to);
  };

  const isHero = variant === 'hero';

  return (
    <header
      className={
        isHero
          ? 'relative z-30 w-full rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-2.5 sm:px-5 py-2'
          : 'sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-[#E2EAE3]'
      }
    >
      <div
        className={
          isHero
            ? 'flex items-center justify-between gap-2 sm:gap-6 w-full'
            : 'mx-auto max-w-[1280px] flex items-center justify-between gap-3 sm:gap-6 px-4 sm:px-8 py-2.5'
        }
      >
        {/* Zone 1: Transparent Brand Logo Only (no text clutter) */}
        <a
          href="/"
          aria-label="V Travel & Tours Skardu Home"
          onClick={(e) => {
            e.preventDefault();
            handleNav('/');
          }}
          className={`inline-flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8CC63F] ${
            isHero
              ? 'bg-white/95 rounded-full px-3 py-1 sm:px-4 sm:py-1.5 shadow-sm'
              : 'rounded-xl py-0.5'
          }`}
        >
          <img
            src={BUSINESS_INFO.logoUrl}
            alt="V Travel & Tours Skardu"
            className="h-8 sm:h-10 w-auto object-contain block"
          />
        </a>

        {/* Zone 2: Desktop Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className={`hidden md:flex items-center gap-1 p-1.5 rounded-full ${
            isHero ? 'bg-white/95 shadow-sm' : 'bg-[#F3F6F3] border border-[#E2EAE3]'
          }`}
        >
          {navItems.map((item) => {
            const active = route === item.path;
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.path);
                }}
                className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B7031] ${
                  active
                    ? 'bg-[#0E1F14] text-white'
                    : 'text-[#1E3325] hover:text-[#1B7031] hover:bg-white/80'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => openBookingModal()}
            className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8CC63F] ${
              isHero
                ? 'bg-[#8CC63F] text-[#0E1F14] hover:bg-[#9BD34F]'
                : 'bg-[#1B7031] text-white hover:bg-[#124C21]'
            }`}
          >
            {t.bookNow}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`md:hidden inline-flex items-center justify-center h-10 w-10 rounded-full transition-colors cursor-pointer shrink-0 ${
              isHero
                ? 'bg-white/95 text-[#0E1F14] hover:bg-white shadow-sm'
                : 'bg-[#F3F6F3] text-[#0E1F14] hover:bg-[#E2EAE3]'
            }`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden absolute left-0 right-0 top-full mt-2 mx-2 rounded-2xl bg-white border border-[#E2EAE3] shadow-2xl p-4 z-50 space-y-3">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = route === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.path);
                  }}
                  className={`px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-[#1B7031] text-white'
                      : 'text-[#0F1F15] hover:bg-[#F3F6F3]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#E2EAE3] flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs text-[#4A5D50]">
              <Globe className="h-3.5 w-3.5 text-[#1B7031]" />
              <select
                aria-label="Mobile currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="rounded-lg border border-[#D4DFD5] bg-[#F7F9F7] px-2 py-1 text-xs font-semibold text-[#0E1F14]"
              >
                {Object.values(CURRENCIES).map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code}
                  </option>
                ))}
              </select>
              <select
                aria-label="Mobile language"
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="rounded-lg border border-[#D4DFD5] bg-[#F7F9F7] px-2 py-1 text-xs font-semibold text-[#0E1F14]"
              >
                <option value="en">EN</option>
                <option value="ur">اردو</option>
                <option value="ar">AR</option>
              </select>
            </div>

            <a
              href={BUSINESS_INFO.phonePrimaryHref}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B7031] font-mono-tabular"
            >
              <Phone className="h-3.5 w-3.5" />
              Call Desk
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
