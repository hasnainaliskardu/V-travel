import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BUSINESS_INFO, type AppRoute } from '../data/travelData';

interface NavbarProps {
  variant?: 'hero' | 'solid';
}

export function Navbar({ variant = 'solid' }: NavbarProps) {
  const { route, navigate, openBookingModal, t } = useApp();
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
          ? 'relative z-30 flex items-center justify-between gap-4 sm:gap-8 px-4 sm:px-7 py-3.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25'
          : 'sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-[#E2EAE3]'
      }
    >
      <div
        className={
          isHero
            ? 'flex items-center justify-between gap-4 sm:gap-8 w-full'
            : 'mx-auto max-w-[1280px] flex items-center justify-between gap-4 sm:gap-8 px-4 sm:px-8 py-3'
        }
      >
        {/* Zone 1: Brand Logo & Single-Line Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNav('/');
          }}
          className="flex items-center gap-3 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8CC63F] rounded-full"
        >
          <span className="inline-flex items-center justify-center h-10 w-10 rounded-full bg-white p-1 shadow-sm overflow-hidden shrink-0">
            <img
              src={BUSINESS_INFO.logoUrl}
              alt="V Travel & Tours Skardu logo"
              className="h-full w-full object-contain"
            />
          </span>
          <span
            className={`font-display text-base sm:text-lg font-bold tracking-tight whitespace-nowrap shrink-0 ${
              isHero ? 'text-white' : 'text-[#0E1F14]'
            }`}
          >
            {BUSINESS_INFO.shortName}
          </span>
        </a>

        {/* Zone 2: Navigation Links (Roavia-inspired crisp white container) */}
        <nav
          aria-label="Primary Navigation"
          className={`hidden md:flex items-center gap-1 p-1.5 rounded-full ${
            isHero
              ? 'bg-white/95 shadow-sm'
              : 'bg-[#F3F6F3] border border-[#E2EAE3]'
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
            className={`px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8CC63F] ${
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
            className={`md:hidden inline-flex items-center justify-center h-11 w-11 rounded-full transition-colors cursor-pointer ${
              isHero
                ? 'bg-white/90 text-[#0E1F14] hover:bg-white'
                : 'bg-[#F3F6F3] text-[#0E1F14] hover:bg-[#E2EAE3]'
            }`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden absolute left-0 right-0 top-full mt-2 mx-2 rounded-2xl bg-white border border-[#E2EAE3] shadow-xl p-4 z-50">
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
          <div className="mt-3 pt-3 border-t border-[#E2EAE3] flex items-center justify-between gap-2 text-xs text-[#4A5D50]">
            <span>{BUSINESS_INFO.phonePrimary}</span>
            <a
              href={BUSINESS_INFO.phonePrimaryHref}
              className="font-semibold text-[#1B7031] underline"
            >
              Call Desk
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
