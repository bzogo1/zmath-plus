import { getSessionUser } from '../../lib/auth.js';
import { getActivity } from '../../lib/state.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 86400000;

function unauthorized() {
  return Response.json({ error: 'Sign in to continue.' }, { status: 401 });
}

function parseKey(value) {
  if (!DAY_KEY.test(String(value || ''))) return null;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    return null;
  }
  return date;
}

function keyOf(date) {
  return date.getUTCFullYear() + '-' +
    String(date.getUTCMonth() + 1).padStart(2, '0') + '-' +
    String(date.getUTCDate()).padStart(2, '0');
}

function todayUTC() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export async function GET(request) {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const url = new URL(request.url);
  const end = parseKey(url.searchParams.get('end')) || todayUTC();
  const start = parseKey(url.searchParams.get('start')) || new Date(end.getTime() - 364 * DAY_MS);

  if (start > end) {
    return Response.json({ error: 'The start date must come before the end date.' }, { status: 400 });
  }
  if ((end - start) / DAY_MS > 366) {
    return Response.json({ error: 'Ask for at most one year at a time.' }, { status: 400 });
  }

  try {
    const days = await getActivity(user, keyOf(start), keyOf(end));
    return Response.json({ days, start: keyOf(start), end: keyOf(end) }, {
      headers: { 'cache-control': 'no-store' },
    });
  } catch (error) {
    console.error('[zmath] failed to load activity', error);
    return Response.json({ error: 'Your activity could not be loaded.' }, { status: 500 });
  }
}
