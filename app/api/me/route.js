import { auth, getSessionUser } from '../../lib/auth.js';
import { deleteAccount, getState, updateProfile } from '../../lib/state.js';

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
    console.error('[zmath] failed to load account', error);
    return Response.json({ error: 'Your account could not be loaded.' }, { status: 500 });
  }
}

export async function PATCH(request) {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 });
  }
  const name = String(body?.name || '').trim();
  if (name.length < 2) {
    return Response.json({ error: 'Enter at least 2 characters.' }, { status: 400 });
  }
  try {
    const authResult = await auth.updateUser({ name });
    if (authResult?.error) {
      return Response.json({ error: authResult.error.message || 'Name could not be updated.' }, { status: 400 });
    }
    const profileResult = await updateProfile(user, name);
    if (!profileResult.ok) return Response.json({ error: profileResult.error }, { status: 400 });
    return Response.json(await getState({ ...user, name }));
  } catch (error) {
    console.error('[zmath] failed to update account', error);
    return Response.json({ error: 'Your account could not be updated.' }, { status: 500 });
  }
}

function clearedAuthCookies() {
  return [
    '__Secure-neon-auth.session_token',
    '__Secure-neon-auth.local.session_data',
    '__Secure-neon-auth.session_challenge',
    '__Secure-neon-auth.session_challange',
  ].map((name) => `${name}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`);
}

export async function DELETE() {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  try {
    await deleteAccount(user);
    const headers = new Headers({ 'cache-control': 'no-store' });
    for (const cookie of clearedAuthCookies()) headers.append('set-cookie', cookie);
    return Response.json({ ok: true }, { headers });
  } catch (error) {
    console.error('[zmath] failed to delete account', error);
    return Response.json({ error: 'Your account could not be deleted.' }, { status: 500 });
  }
}
