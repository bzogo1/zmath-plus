import { getSessionUser } from '../../lib/auth.js';
import { getState, saveState } from '../../lib/state.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function unauthorized() {
  return Response.json({ error: 'Sign in to continue.' }, { status: 401 });
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  try {
    return Response.json(await getState(user), { headers: { 'cache-control': 'no-store' } });
  } catch (error) {
    console.error('[zmath] failed to load state', error);
    return Response.json({ error: 'Your account data could not be loaded.' }, { status: 500 });
  }
}

export async function PUT(request) {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 });
  }
  if (!body || typeof body !== 'object' || !body.progress || typeof body.progress !== 'object') {
    return Response.json({ error: 'Progress is required.' }, { status: 400 });
  }
  try {
    await saveState(user, body);
    return Response.json({ ok: true });
  } catch (error) {
    console.error('[zmath] failed to save state', error);
    return Response.json({ error: 'Your progress could not be saved.' }, { status: 500 });
  }
}
