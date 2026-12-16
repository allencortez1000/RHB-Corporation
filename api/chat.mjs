// The chat on Vercel, at /api/chat. The same code as on Netlify (netlify/functions/chat/chat.mjs); only the visitor's
// address, for the per-visitor limit, is read from Vercel's header. Needs private_api (and optionally model) in the
// Vercel project's Environment Variables (docs/chat.md).
import handler from '../netlify/functions/chat/chat.mjs';

const ip = req => (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || req.headers.get('x-real-ip') || undefined;

export function POST(req) {
  return handler(req, { ip: ip(req) });
}

export function GET(req) {
  return handler(req, { ip: ip(req) });
}
