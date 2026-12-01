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

export async function fetchProviderStatus(
  fromCode: string,
  toCode: string
): Promise<ProviderStatusResponse> {
  const res = await fetch(
    `/api/flights/status?from=${encodeURIComponent(fromCode)}&to=${encodeURIComponent(toCode)}`
  );
  if (!res.ok) {
    throw new Error('Unable to verify flight inventory provider status.');
  }
  return (await res.json()) as ProviderStatusResponse;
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

  // Build an honest custom route corridor card for any airport pairing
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
  const res = await fetch('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await res.json()) as SavedBookingResponse & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Could not submit booking request.');
  }
  return data;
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
  const data = await res.json();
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
  const res = await fetch('/api/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Unable to submit inquiry.');
  }
  return data;
}

export async function fetchNotifications(): Promise<FlightNotification[]> {
  const res = await fetch('/api/notifications');
  if (!res.ok) return [];
  const data = (await res.json()) as { notifications?: FlightNotification[] };
  return data.notifications ?? [];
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
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Subscription failed.');
  }
}

export function buildWhatsAppBookingLink(text: string): string {
  return `https://wa.me/${BUSINESS_INFO.whatsappPrimary}?text=${encodeURIComponent(text)}`;
}
