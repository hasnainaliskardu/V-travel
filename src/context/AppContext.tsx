import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  CURRENCIES,
  TRANSLATIONS,
  type AppRoute,
  type CurrencyCode,
  type LanguageCode,
} from '../data/travelData';
import {
  fetchNotifications,
  type FlightNotification,
  type FlightSearchQuery,
} from '../services/flightProvider';

export interface BookingPrefill {
  bookingType?: 'flight' | 'package' | 'bundle';
  tripType?: 'one-way' | 'round-trip';
  departureCity?: string;
  destinationCity?: string;
  departureDate?: string;
  returnDate?: string;
  passengers?: number;
  cabinClass?: string;
  seatPreference?: string;
  packageName?: string;
  notes?: string;
}

interface AppContextValue {
  route: AppRoute;
  navigate: (to: AppRoute) => void;
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  formatPrice: (pkrAmount: number) => string;
  formatRange: (minPKR: number, maxPKR: number) => string;
  language: LanguageCode;
  setLanguage: (l: LanguageCode) => void;
  t: (typeof TRANSLATIONS)['en'];
  bookingModalOpen: boolean;
  bookingPrefill: BookingPrefill;
  openBookingModal: (prefill?: BookingPrefill) => void;
  closeBookingModal: () => void;
  assistantOpen: boolean;
  setAssistantOpen: (open: boolean) => void;
  alertsOpen: boolean;
  setAlertsOpen: (open: boolean) => void;
  notifications: FlightNotification[];
  unreadAlerts: number;
  markAlertsRead: () => void;
  flightSearchState: FlightSearchQuery;
  setFlightSearchState: React.Dispatch<React.SetStateAction<FlightSearchQuery>>;
}

const AppContext = createContext<AppContextValue | null>(null);

const ROUTE_META: Record<AppRoute, { title: string; description: string }> = {
  '/': {
    title: 'V Travel & Tours Skardu | Airline Ticketing & Karakoram Tours',
    description:
      'Licensed tour operator and airline ticketing agency at CMH Chowk, Gamba Skardu. Book domestic & international flights and curated Skardu packages.',
  },
  '/flights': {
    title: 'Flight Reservations & Schedules | V Travel & Tours Skardu',
    description:
      'Search Islamabad–Skardu, Lahore–Skardu, Karachi–Skardu, and international flight corridors with real-time Skardu weather advisories and desk booking.',
  },
  '/packages': {
    title: 'Skardu & Karakoram Tour Packages | V Travel & Tours Skardu',
    description:
      'Explore licensed Skardu Valley, Shangrila Lake, Deosai Plains, Shigar Fort, and Hunza tour packages with multi-currency estimates.',
  },
  '/about': {
    title: 'About Us | V Travel & Tours Skardu',
    description:
      'Learn about V Travel & Tours Skardu — licensed by the Gilgit-Baltistan Tourism Department, rated 5.0/5 on Google, serving travelers from CMH Chowk.',
  },
  '/contact': {
    title: 'Contact & Skardu Office | V Travel & Tours Skardu',
    description:
      'Visit V Travel & Tours Skardu at First Floor, HBL Bank, Gamba Skardu, CMH Chowk or call +92 348 4511415 for bookings and travel support.',
  },
};

function parseRoute(pathname: string): AppRoute {
  if (pathname === '/flights' || pathname === '/packages' || pathname === '/about' || pathname === '/contact') {
    return pathname;
  }
  return '/';
}

function getDefaultDate(daysAhead: number): string {
  const d = new Date(Date.now() + daysAhead * 86400000);
  return d.toISOString().slice(0, 10);
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<AppRoute>(() => parseRoute(window.location.pathname));
  const [currency, setCurrency] = useState<CurrencyCode>('PKR');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingPrefill, setBookingPrefill] = useState<BookingPrefill>({});
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [notifications, setNotifications] = useState<FlightNotification[]>([]);
  const [unreadAlerts, setUnreadAlerts] = useState(0);

  const [flightSearchState, setFlightSearchState] = useState<FlightSearchQuery>({
    tripType: 'round-trip',
    fromCode: 'ISB',
    toCode: 'KDU',
    departureDate: getDefaultDate(7),
    returnDate: getDefaultDate(12),
    passengers: 2,
    cabinClass: 'Economy',
  });

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const meta = ROUTE_META[route];
    document.title = meta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.description);
  }, [route]);

  useEffect(() => {
    let active = true;
    void fetchNotifications().then((list) => {
      if (active) {
        setNotifications(list);
        setUnreadAlerts(list.length > 0 ? 1 : 0);
      }
    });

    const source = new EventSource('/api/notifications/stream');
    source.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data) as FlightNotification & { type?: string };
        if (parsed.type === 'connected') return;
        if (parsed.id && parsed.title) {
          setNotifications((prev) => [parsed, ...prev.filter((n) => n.id !== parsed.id)].slice(0, 20));
          setUnreadAlerts((c) => c + 1);
        }
      } catch {
        // Ignore malformed SSE chunks
      }
    };

    return () => {
      active = false;
      source.close();
    };
  }, []);

  const navigate = useCallback((to: AppRoute) => {
    if (window.location.pathname !== to) {
      window.history.pushState({}, '', to);
    }
    setRoute(to);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openBookingModal = useCallback((prefill?: BookingPrefill) => {
    setBookingPrefill(prefill ?? {});
    setBookingModalOpen(true);
  }, []);

  const closeBookingModal = useCallback(() => {
    setBookingModalOpen(false);
  }, []);

  const formatPrice = useCallback(
    (pkrAmount: number) => {
      const cfg = CURRENCIES[currency];
      const converted = pkrAmount * cfg.rateFromPKR;
      const rounded = currency === 'PKR' ? Math.round(converted / 100) * 100 : Math.round(converted);
      return `${cfg.symbol}${rounded.toLocaleString('en-US')}`;
    },
    [currency]
  );

  const formatRange = useCallback(
    (minPKR: number, maxPKR: number) => {
      return `${formatPrice(minPKR)} – ${formatPrice(maxPKR)}`;
    },
    [formatPrice]
  );

  const markAlertsRead = useCallback(() => {
    setUnreadAlerts(0);
  }, []);

  return (
    <AppContext.Provider
      value={{
        route,
        navigate,
        currency,
        setCurrency,
        formatPrice,
        formatRange,
        language,
        setLanguage,
        t: TRANSLATIONS[language],
        bookingModalOpen,
        bookingPrefill,
        openBookingModal,
        closeBookingModal,
        assistantOpen,
        setAssistantOpen,
        alertsOpen,
        setAlertsOpen,
        notifications,
        unreadAlerts,
        markAlertsRead,
        flightSearchState,
        setFlightSearchState,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
