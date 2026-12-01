import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import express, { type Request, type Response } from 'express';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_FILE = path.resolve(DATA_DIR, 'store.json');

interface BookingRecord {
  refId: string;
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
  status: 'Pending Desk Confirmation' | 'In Review' | 'Confirmed';
  createdAt: string;
}

interface InquiryRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

interface AlertSubscription {
  id: string;
  route: string;
  contact: string;
  channel: 'whatsapp' | 'email';
  createdAt: string;
}

interface FlightNotification {
  id: string;
  title: string;
  route: string;
  severity: 'info' | 'advisory' | 'success';
  message: string;
  timestamp: string;
}

interface StoreData {
  bookings: BookingRecord[];
  inquiries: InquiryRecord[];
  subscriptions: AlertSubscription[];
  notifications: FlightNotification[];
}

const DEFAULT_NOTIFICATIONS: FlightNotification[] = [
  {
    id: 'ntf-kdu-01',
    title: 'Skardu (KDU) Morning Weather Window',
    route: 'ISB ↔ KDU',
    severity: 'info',
    message: 'Clear mountain visibility reported along the Indus corridor. Morning departures remain subject to CAA aviation clearance.',
    timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
  },
  {
    id: 'ntf-kdu-02',
    title: 'Luggage & Rebooking Desk Open',
    route: 'All Domestic & Intl',
    severity: 'success',
    message: 'V Travel Skardu ticketing desk at CMH Chowk is assisting with seat requests and itinerary changes until 8:30 PM PKT.',
    timestamp: new Date(Date.now() - 95 * 60 * 1000).toISOString(),
  },
  {
    id: 'ntf-kdu-03',
    title: 'Peak Karakoram Travel Advisory',
    route: 'LHE / KHI ↔ KDU',
    severity: 'advisory',
    message: 'Allow a 1-day buffer on connecting international flights out of Islamabad when traveling to or from Skardu.',
    timestamp: new Date(Date.now() - 240 * 60 * 1000).toISOString(),
  },
];

let memoryStore: StoreData = {
  bookings: [],
  inquiries: [],
  subscriptions: [],
  notifications: [...DEFAULT_NOTIFICATIONS],
};

const sseClients = new Set<Response>();

async function loadStore(): Promise<void> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const raw = await fs.readFile(STORE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    memoryStore = {
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
      subscriptions: Array.isArray(parsed.subscriptions) ? parsed.subscriptions : [],
      notifications:
        Array.isArray(parsed.notifications) && parsed.notifications.length > 0
          ? parsed.notifications
          : [...DEFAULT_NOTIFICATIONS],
    };
  } catch {
    await saveStore();
  }
}

async function saveStore(): Promise<void> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(STORE_FILE, JSON.stringify(memoryStore, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to persist store:', err);
  }
}

function broadcastNotification(notification: FlightNotification): void {
  memoryStore.notifications = [notification, ...memoryStore.notifications].slice(0, 20);
  void saveStore();
  const payload = `data: ${JSON.stringify(notification)}\n\n`;
  for (const client of sseClients) {
    client.write(payload);
  }
}

function cleanString(val: unknown, maxLen = 300): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer(): Promise<void> {
  await loadStore();

  const app = express();
  app.use(express.json({ limit: '256kb' }));

  // Health & Provider Status
  app.get('/api/health', (_req: Request, res: Response) => {
    const gdsConfigured = Boolean(
      process.env.GDS_PROVIDER_URL && process.env.GDS_PROVIDER_API_KEY
    );
    res.json({
      ok: true,
      service: 'V Travel & Tours Skardu API',
      gdsConnected: gdsConfigured,
      gdsProviderName: process.env.GDS_PROVIDER_NAME || null,
      aiReady: Boolean(
        process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
      ),
    });
  });

  // Flight provider architecture status endpoint (honest when GDS is unconfigured)
  app.get('/api/flights/status', (req: Request, res: Response) => {
    const from = cleanString(req.query.from, 10).toUpperCase() || 'ISB';
    const to = cleanString(req.query.to, 10).toUpperCase() || 'KDU';
    const gdsConfigured = Boolean(
      process.env.GDS_PROVIDER_URL && process.env.GDS_PROVIDER_API_KEY
    );

    res.json({
      mode: gdsConfigured ? 'live_gds' : 'desk_verification',
      providerName: process.env.GDS_PROVIDER_NAME || 'Manual Ticketing Desk',
      route: `${from}-${to}`,
      notice: gdsConfigured
        ? 'Connected to authorized GDS inventory provider.'
        : 'Live airline GDS credentials are not connected yet. Typical scheduled corridors are displayed for trip planning; our Skardu desk confirms exact live fares and seat availability before issuance.',
    });
  });

  // Real-time notifications list
  app.get('/api/notifications', (_req: Request, res: Response) => {
    res.json({ notifications: memoryStore.notifications });
  });

  // SSE stream for real-time flight & booking notifications
  app.get('/api/notifications/stream', (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    res.write(`data: ${JSON.stringify({ type: 'connected', count: memoryStore.notifications.length })}\n\n`);
    sseClients.add(res);

    const keepAlive = setInterval(() => {
      res.write(': ping\n\n');
    }, 25000);

    req.on('close', () => {
      clearInterval(keepAlive);
      sseClients.delete(res);
    });
  });

  // Subscribe to route flight alerts
  app.post('/api/notifications/subscribe', async (req: Request, res: Response) => {
    const route = cleanString(req.body?.route, 40) || 'ISB ↔ KDU';
    const contact = cleanString(req.body?.contact, 120);
    const channel = req.body?.channel === 'email' ? 'email' : 'whatsapp';

    if (!contact || contact.length < 5) {
      res.status(400).json({ error: 'Please provide a valid WhatsApp number or email address.' });
      return;
    }
    if (channel === 'email' && !isValidEmail(contact)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const subscription: AlertSubscription = {
      id: `sub-${crypto.randomBytes(4).toString('hex')}`,
      route,
      contact,
      channel,
      createdAt: new Date().toISOString(),
    };

    memoryStore.subscriptions.push(subscription);
    await saveStore();

    broadcastNotification({
      id: `ntf-${crypto.randomBytes(4).toString('hex')}`,
      title: 'Flight Alert Registered',
      route,
      severity: 'success',
      message: `Route alert activated via ${channel === 'email' ? 'Email' : 'WhatsApp'} for ${route}.`,
      timestamp: new Date().toISOString(),
    });

    res.status(201).json({ subscription });
  });

  // Submit a flight or tour booking request
  app.post('/api/bookings', async (req: Request, res: Response) => {
    const bookingTypeRaw = cleanString(req.body?.bookingType, 20);
    const bookingType: BookingRecord['bookingType'] =
      bookingTypeRaw === 'package' || bookingTypeRaw === 'bundle' ? bookingTypeRaw : 'flight';
    const tripType: BookingRecord['tripType'] =
      req.body?.tripType === 'one-way' ? 'one-way' : 'round-trip';

    const departureCity = cleanString(req.body?.departureCity, 80);
    const destinationCity = cleanString(req.body?.destinationCity, 80);
    const departureDate = cleanString(req.body?.departureDate, 30);
    const returnDate = cleanString(req.body?.returnDate, 30);
    const passengers = Number(req.body?.passengers) || 1;
    const cabinClass = cleanString(req.body?.cabinClass, 40) || 'Economy';
    const seatPreference = cleanString(req.body?.seatPreference, 60);
    const packageName = cleanString(req.body?.packageName, 120);
    const passengerName = cleanString(req.body?.passengerName, 100);
    const phone = cleanString(req.body?.phone, 40);
    const email = cleanString(req.body?.email, 120);
    const notes = cleanString(req.body?.notes, 600);
    const currency = cleanString(req.body?.currency, 6) || 'PKR';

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
    if (bookingType === 'flight' && (!departureCity || !destinationCity)) {
      res.status(400).json({ error: 'Please specify both departure and destination cities.' });
      return;
    }
    if (passengers < 1 || passengers > 20) {
      res.status(400).json({ error: 'Passenger count must be between 1 and 20.' });
      return;
    }

    const refId = `VTT-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const record: BookingRecord = {
      refId,
      bookingType,
      tripType,
      departureCity: departureCity || 'Islamabad (ISB)',
      destinationCity: destinationCity || 'Skardu (KDU)',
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
    };

    memoryStore.bookings.unshift(record);
    await saveStore();

    broadcastNotification({
      id: `ntf-${crypto.randomBytes(4).toString('hex')}`,
      title: `Booking Request ${refId}`,
      route: packageName ? packageName : `${record.departureCity} → ${record.destinationCity}`,
      severity: 'info',
      message: `Request received for ${passengers} traveler(s). Our Skardu desk is verifying availability.`,
      timestamp: record.createdAt,
    });

    res.status(201).json({
      booking: record,
      message:
        'Your booking request has been logged with the V Travel & Tours Skardu desk. A travel specialist will verify live airline/tour availability and confirm with you shortly.',
    });
  });

  // Look up submitted booking request status
  app.get('/api/bookings/:refId', (req: Request, res: Response) => {
    const refId = cleanString(req.params.refId, 30).toUpperCase();
    const found = memoryStore.bookings.find((b) => b.refId === refId);
    if (!found) {
      res.status(404).json({ error: 'No booking request found for that reference ID.' });
      return;
    }
    res.json({
      refId: found.refId,
      status: found.status,
      bookingType: found.bookingType,
      route: found.packageName || `${found.departureCity} → ${found.destinationCity}`,
      departureDate: found.departureDate,
      passengers: found.passengers,
      createdAt: found.createdAt,
    });
  });

  // Contact inquiry submission
  app.post('/api/inquiries', async (req: Request, res: Response) => {
    const name = cleanString(req.body?.name, 100);
    const phone = cleanString(req.body?.phone, 40);
    const email = cleanString(req.body?.email, 120);
    const subject = cleanString(req.body?.subject, 120) || 'General Travel Inquiry';
    const message = cleanString(req.body?.message, 1500);

    if (!name || name.length < 2) {
      res.status(400).json({ error: 'Please enter your name.' });
      return;
    }
    if (!phone || phone.length < 7) {
      res.status(400).json({ error: 'Please enter a valid phone number.' });
      return;
    }
    if (!email || !isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!message || message.length < 10) {
      res.status(400).json({ error: 'Please write a brief message (at least 10 characters).' });
      return;
    }

    const inquiry: InquiryRecord = {
      id: `INQ-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      name,
      phone,
      email,
      subject,
      message,
      createdAt: new Date().toISOString(),
    };

    memoryStore.inquiries.unshift(inquiry);
    await saveStore();

    res.status(201).json({
      inquiry,
      message: 'Inquiry received. Our Skardu office team will respond via phone or email.',
    });
  });

  // Server-side AI Travel & Ticketing Assistant
  app.post('/api/assistant', async (req: Request, res: Response) => {
    const prompt = cleanString(req.body?.message, 1200);
    const historyRaw: unknown[] = Array.isArray(req.body?.history)
      ? req.body.history.slice(-8)
      : [];
    const currency = cleanString(req.body?.currency, 6) || 'PKR';
    const language = cleanString(req.body?.language, 10) || 'en';

    if (!prompt) {
      res.status(400).json({ error: 'Please enter a question for the travel assistant.' });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'The AI Travel Assistant is not configured with an active Gemini API key right now. Please submit a Booking Request or message our desk directly on WhatsApp (+92 348 4511415).',
      });
      return;
    }

    const systemInstruction = `You are the official AI Travel & Ticketing Concierge for V Travel & Tours Skardu, a licensed tour operator listed with the Gilgit-Baltistan Tourism Department.
Office Location: First Floor, HBL Bank, Gamba Skardu, CMH Chowk, Opposite NBP Bank, Skardu, Gilgit-Baltistan, Pakistan.
Primary Phone / WhatsApp: +92 348 4511415
Secondary Phone: +92 370 5198026
Facebook: https://www.facebook.com/Vtravelsskardu/
Business Hours: Open until 8:30 PM PKT (advise travelers to call ahead to verify seasonal or Friday hours).

Your responsibilities:
- Help travelers plan flights to/from Skardu (KDU), Islamabad (ISB), Lahore (LHE), Karachi (KHI), and international corridors (DXB, JED, RUH, DOH, LHR).
- Recommend Skardu & Karakoram tours (Shangrila / Kachura Lakes, Deosai National Park, Shigar Valley & Fort, Khaplu, Attabad & Hunza).
- Give practical mountain travel advice (e.g., Skardu flights are weather-dependent; advise keeping a 1-day buffer before international connections; Deosai Plains are best June–September).
- Respond in language "${language}" (en = English, ur = Urdu in clear readable script, ar = Arabic) and reference indicative budget ranges in "${currency}" when asked about trip planning, explicitly noting they are indicative estimates.

CRITICAL RULES:
1. NEVER fabricate live airline seat availability, exact real-time ticket fares, flight PNR numbers, or confirmed reservations. State clearly that live availability and final pricing are verified by the V Travel & Tours Skardu ticketing desk.
2. Keep replies warm, concise, structured, and under 160 words.
3. Encourage the user to click "Request Booking" or contact +92 348 4511415 on WhatsApp when ready to reserve.`;

    const formattedHistory = historyRaw
      .filter(
        (m: unknown): m is { role: string; text: string } =>
          typeof m === 'object' &&
          m !== null &&
          typeof (m as { text?: unknown }).text === 'string' &&
          ((m as { role?: unknown }).role === 'user' || (m as { role?: unknown }).role === 'assistant')
      )
      .map((m: { role: string; text: string }) => `${m.role === 'user' ? 'Traveler' : 'Assistant'}: ${m.text.slice(0, 500)}`)
      .join('\n');

    const fullContents = formattedHistory
      ? `Recent conversation:\n${formattedHistory}\n\nTraveler: ${prompt}`
      : prompt;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: fullContents,
        config: {
          systemInstruction,
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'Assistant returned an empty response. Please try again.' });
        return;
      }
      res.json({ reply });
    } catch (err) {
      const errMessage = err instanceof Error ? err.message : 'Unable to reach AI service.';
      console.error('Gemini assistant error:', errMessage);
      res.status(502).json({
        error:
          'Unable to reach the AI assistant right now. Please use our Booking Request form or WhatsApp (+92 348 4511415).',
      });
    }
  });

  // Frontend middleware / static serving
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`V Travel & Tours Skardu server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
