import { BUSINESS_INFO, CORRIDOR_DIRECTORY, type CorridorTemplate } from '../data/travelData';

export interface FlightSearchQuery {
  tripType: 'one-way' | 'round-trip';
  fromCode: string;
  toCode: string;
  departureDate: string;
  returnDate?: string;
  passengers: number;
  cabinClass: string;
}

export interface ProviderStatusResponse {
  mode: 'live_gds' | 'desk_verification';
  providerName: string;
  route: string;
  notice: string;
}

export interface BookingPayload {
  bookingType: 'flight' | 'package' | 'bundle';
  tripType: 'one-way' | 'round-trip';
  departureCity: string;
  destinationCity: string;
  departureDate: string;
  returnDate?: string;
  passengers: number;
  cabinClass: string;
  seatPreference?: string;
  packageName?: string;
  passengerName: string;
  phone: string;
  email: string;
  notes?: string;
  currency: string;
}

export interface SavedBookingResponse {
  booking: {
    refId: string;
    bookingType: string;
    tripType: string;
    departureCity: string;
    destinationCity: string;
    departureDate: string;
    returnDate?: string;
    passengers: number;
    cabinClass: string;
    seatPreference?: string;
    packageName?: string;
    passengerName: string;
    phone: string;
    email: string;
    status: string;
    createdAt: string;
  };
  message: string;
}

export interface FlightNotification {
  id: string;
  title: string;
  route: string;
  severity: 'info' | 'advisory' | 'success';
  message: string;
  timestamp: string;
}

async function parseJsonSafe<T>(res: Response): Promise<T | null> {
  const ct = res.headers.get('content-type') || '';
  if (!ct.includes('application/json')) return null;
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchProviderStatus(
  fromCode: string,
  toCode: string
): Promise<ProviderStatusResponse> {
  try {
    const res = await fetch(
      `/api/flights/status?from=${encodeURIComponent(fromCode)}&to=${encodeURIComponent(toCode)}`
    );
    const data = await parseJsonSafe<ProviderStatusResponse>(res);
    if (res.ok && data) return data;
  } catch {
    // Fallback below when backend API is not mounted yet
  }
  return {
    mode: 'desk_verification',
    providerName: 'Manual Ticketing Desk',
    route: `${fromCode}-${toCode}`,
    notice:
      'Typical route corridors and indicative fare ranges are displayed for trip planning. Submit a request or message us on WhatsApp (+92 348 4511415) for live airline availability and exact fares.',
  };
}

/**
 * Matches typical route corridors for planning when live GDS credentials
 * are not connected. Never fabricates live seat counts or guaranteed fares.
 */
export function getMatchingCorridors(query: FlightSearchQuery): CorridorTemplate[] {
  const exact = CORRIDOR_DIRECTORY.filter(
    (c) => c.fromCode === query.fromCode && c.toCode === query.toCode
  );
  if (exact.length > 0) return exact;

  return [
    {
      id: `custom-${query.fromCode}-${query.toCode}`,
      fromCode: query.fromCode,
      fromCity: query.fromCode,
      fromAirport: `${query.fromCode} Departure`,
      toCode: query.toCode,
      toCity: query.toCode,
      toAirport: `${query.toCode} Arrival`,
      typicalWindow: 'Multiple Daily & Connecting Schedules',
      typicalDuration: 'Verified on Request',
      stopsLabel: 'Direct or 1-Stop via ISB / DXB',
      cabinSupport: ['Economy', 'Executive Economy', 'Business'],
      baggageNote: 'Baggage allowance verified per airline tariff upon desk check',
      weatherDependent: query.fromCode === 'KDU' || query.toCode === 'KDU',
      carrierCategory: 'Authorized Domestic & International Partners',
      indicativeRangePKR: [35000, 145000],
    },
    ...CORRIDOR_DIRECTORY.slice(0, 2),
  ];
}

export async function submitBookingRequest(
  payload: BookingPayload
): Promise<SavedBookingResponse> {
  try {
    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await parseJsonSafe<SavedBookingResponse & { error?: string }>(res);
    if (data) {
      if (!res.ok) {
        throw new Error(data.error || 'Could not submit booking request.');
      }
      return data;
    }
  } catch (err) {
    if (err instanceof Error && err.message !== 'Failed to fetch') {
      throw err;
    }
  }

  // Fallback for static deployments before backend API is connected
  const refId = `VTT-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const fallbackRecord: SavedBookingResponse = {
    booking: {
      refId,
      bookingType: payload.bookingType,
      tripType: payload.tripType,
      departureCity: payload.departureCity,
      destinationCity: payload.destinationCity,
      departureDate: payload.departureDate,
      returnDate: payload.returnDate,
      passengers: payload.passengers,
      cabinClass: payload.cabinClass,
      seatPreference: payload.seatPreference,
      packageName: payload.packageName,
      passengerName: payload.passengerName,
      phone: payload.phone,
      email: payload.email,
      status: 'Ready for WhatsApp Desk Confirmation',
      createdAt: new Date().toISOString(),
    },
    message:
      'Your booking request summary is ready. Click "Fast-Track via WhatsApp" below to send your details directly to our Skardu desk.',
  };
  return fallbackRecord;
}

export async function lookupBookingByRef(refId: string): Promise<{
  refId: string;
  status: string;
  bookingType: string;
  route: string;
  departureDate: string;
  passengers: number;
  createdAt: string;
}> {
  const res = await fetch(`/api/bookings/${encodeURIComponent(refId.trim())}`);
  const data = await parseJsonSafe<{
    refId: string;
    status: string;
    bookingType: string;
    route: string;
    departureDate: string;
    passengers: number;
    createdAt: string;
    error?: string;
  }>(res);
  if (!data) {
    throw new Error('Booking lookup requires the live API server, or contact +92 348 4511415.');
  }
  if (!res.ok) {
    throw new Error(data.error || 'Booking reference not found.');
  }
  return data;
}

export async function submitContactInquiry(payload: {
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
}): Promise<{ inquiry: { id: string }; message: string }> {
  try {
    const res = await fetch('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await parseJsonSafe<{ inquiry: { id: string }; message: string; error?: string }>(res);
    if (data) {
      if (!res.ok) {
        throw new Error(data.error || 'Unable to submit inquiry.');
      }
      return data;
    }
  } catch (err) {
    if (err instanceof Error && err.message !== 'Failed to fetch') {
      throw err;
    }
  }

  return {
    inquiry: { id: `INQ-${Math.random().toString(36).slice(2, 8).toUpperCase()}` },
    message: 'Inquiry prepared. Use "Follow up on WhatsApp" below to send directly to our Skardu office.',
  };
}

export async function fetchNotifications(): Promise<FlightNotification[]> {
  try {
    const res = await fetch('/api/notifications');
    const data = await parseJsonSafe<{ notifications?: FlightNotification[] }>(res);
    if (res.ok && data?.notifications) return data.notifications;
  } catch {
    // Fallback below
  }
  return [
    {
      id: 'ntf-kdu-static',
      title: 'Skardu (KDU) Morning Flight Advisory',
      route: 'ISB ↔ KDU',
      severity: 'info',
      message:
        'Mountain flights into Skardu depend on clear morning visibility. Contact our CMH Chowk desk (+92 348 4511415) for live status.',
      timestamp: new Date().toISOString(),
    },
  ];
}

export async function subscribeFlightAlerts(payload: {
  route: string;
  contact: string;
  channel: 'whatsapp' | 'email';
}): Promise<void> {
  const res = await fetch('/api/notifications/subscribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe<{ error?: string }>(res);
  if (!data) {
    throw new Error('Alert subscriptions require the live API server. Message +92 348 4511415 on WhatsApp for updates.');
  }
  if (!res.ok) {
    throw new Error(data.error || 'Subscription failed.');
  }
}

export function buildWhatsAppBookingLink(text: string): string {
  return `https://wa.me/${BUSINESS_INFO.whatsappPrimary}?text=${encodeURIComponent(text)}`;
}
