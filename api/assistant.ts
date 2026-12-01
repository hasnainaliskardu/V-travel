import type { IncomingMessage, ServerResponse } from 'node:http';
import { GoogleGenAI } from '@google/genai';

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
  const prompt = cleanString(body.message, 1200);
  const historyRaw: unknown[] = Array.isArray(body.history) ? body.history.slice(-8) : [];
  const currency = cleanString(body.currency, 6) || 'PKR';
  const language = cleanString(body.language, 10) || 'en';

  if (!prompt) {
    res.status(400).json({ error: 'Please enter a question for the travel assistant.' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    res.status(503).json({
      error:
        'GEMINI_API_KEY is not configured in environment variables yet. Please submit a Booking Request or message our Skardu desk on WhatsApp (+92 348 4511415).',
    });
    return;
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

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
    .map(
      (m: { role: string; text: string }) =>
        `${m.role === 'user' ? 'Traveler' : 'Assistant'}: ${m.text.slice(0, 500)}`
    )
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
    res.status(200).json({ reply });
  } catch (err) {
    const errMessage = err instanceof Error ? err.message : 'Unable to reach AI service.';
    console.error('Vercel Gemini assistant error:', errMessage);
    res.status(502).json({
      error:
        'Unable to reach the AI assistant right now. Please use our Booking Request form or WhatsApp (+92 348 4511415).',
    });
  }
}
