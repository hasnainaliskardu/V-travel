import type { IncomingMessage, ServerResponse } from 'node:http';

interface VercelRequest extends IncomingMessage {
  query?: Record<string, string | string[] | undefined>;
}

interface VercelResponse extends ServerResponse {
  status(code: number): VercelResponse;
  json(data: unknown): void;
}

export default function handler(req: VercelRequest, res: VercelResponse): void {
  const rawFrom = Array.isArray(req.query?.from) ? req.query?.from[0] : req.query?.from;
  const rawTo = Array.isArray(req.query?.to) ? req.query?.to[0] : req.query?.to;
  const from = (rawFrom || 'ISB').slice(0, 10).toUpperCase();
  const to = (rawTo || 'KDU').slice(0, 10).toUpperCase();

  const gdsConfigured = Boolean(
    process.env.GDS_PROVIDER_URL && process.env.GDS_PROVIDER_API_KEY
  );

  res.status(200).json({
    mode: gdsConfigured ? 'live_gds' : 'desk_verification',
    providerName: process.env.GDS_PROVIDER_NAME || 'Manual Ticketing Desk',
    route: `${from}-${to}`,
    notice: gdsConfigured
      ? 'Connected to authorized GDS inventory provider.'
      : 'Live airline GDS credentials are not connected yet. Typical scheduled corridors are displayed for trip planning; our Skardu desk confirms exact live fares and seat availability before issuance.',
  });
}
