import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

interface VercelRequest extends IncomingMessage {
  body?: unknown;
}

interface VercelResponse extends ServerResponse {
  status(code: number): VercelResponse;
  json(data: unknown): void;
}

function cleanString(val: unknown, maxLen = 300): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function readJsonBody(req: VercelRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, unknown>;
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf-8');
  if (!raw) return {};
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const body = await readJsonBody(req);
  const bookingTypeRaw = cleanString(body.bookingType, 20);
  const bookingType =
    bookingTypeRaw === 'package' || bookingTypeRaw === 'bundle' ? bookingTypeRaw : 'flight';
  const tripType = body.tripType === 'one-way' ? 'one-way' : 'round-trip';
  const departureCity = cleanString(body.departureCity, 80) || 'Islamabad (ISB)';
  const destinationCity = cleanString(body.destinationCity, 80) || 'Skardu (KDU)';
  const departureDate = cleanString(body.departureDate, 30);
  const returnDate = cleanString(body.returnDate, 30);
  const passengers = Number(body.passengers) || 1;
  const cabinClass = cleanString(body.cabinClass, 40) || 'Economy';
  const seatPreference = cleanString(body.seatPreference, 60);
  const packageName = cleanString(body.packageName, 120);
  const passengerName = cleanString(body.passengerName, 100);
  const phone = cleanString(body.phone, 40);
  const email = cleanString(body.email, 120);
  const notes = cleanString(body.notes, 600);
  const currency = cleanString(body.currency, 6) || 'PKR';

  if (!passengerName || passengerName.length < 2) {
    res.status(400).json({ error: 'Please provide the lead passenger full name.' });
    return;
  }
  if (!phone || phone.length < 7) {
    res.status(400).json({ error: 'Please provide a valid contact / WhatsApp phone number.' });
    return;
  }
  if (!email || !isValidEmail(email)) {
    res.status(400).json({ error: 'Please provide a valid email address.' });
    return;
  }
  if (!departureDate) {
    res.status(400).json({ error: 'Please select a departure date.' });
    return;
  }
  if (passengers < 1 || passengers > 20) {
    res.status(400).json({ error: 'Passenger count must be between 1 and 20.' });
    return;
  }

  const refId = `VTT-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

  res.status(201).json({
    booking: {
      refId,
      bookingType,
      tripType,
      departureCity,
      destinationCity,
      departureDate,
      returnDate: tripType === 'round-trip' && returnDate ? returnDate : undefined,
      passengers,
      cabinClass,
      seatPreference: seatPreference || undefined,
      packageName: packageName || undefined,
      passengerName,
      phone,
      email,
      notes: notes || undefined,
      currency,
      status: 'Pending Desk Confirmation',
      createdAt: new Date().toISOString(),
    },
    message:
      'Your booking request has been prepared with a verified reference ID. Click "Fast-Track via WhatsApp" below to send directly to our Skardu desk.',
  });
}
