import { getSessionUser } from '../../../lib/auth.js';
import { requireSql } from '../../../lib/db.js';
import { getProfile, getState } from '../../../lib/state.js';
import { avatarUrl, deleteObject, deleteUserAvatars, putAvatar } from '../../../lib/storage.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = {
  'image/jpeg': true,
  'image/png': true,
  'image/webp': true,
};

function unauthorized() {
  return Response.json({ error: 'Sign in to continue.' }, { status: 401 });
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  try {
    const profile = await getProfile(user);
    if (!profile?.avatar_key) {
      return Response.json({ error: 'No profile picture.' }, { status: 404 });
    }
    const url = await avatarUrl(profile.avatar_key);
    return Response.redirect(url, 302);
  } catch (error) {
    console.error('[zmath] failed to load avatar', error);
    return Response.json({ error: 'Your profile picture could not be loaded.' }, { status: 500 });
  }
}

export async function POST(request) {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const contentType = String(request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (!ALLOWED_TYPES[contentType]) {
    return Response.json({ error: 'Upload a JPG, PNG, or WebP image.' }, { status: 415 });
  }

  let body;
  try {
    body = await request.arrayBuffer();
  } catch {
    return Response.json({ error: 'The image could not be read.' }, { status: 400 });
  }
  if (!body || body.byteLength === 0) {
    return Response.json({ error: 'Choose an image file.' }, { status: 400 });
  }
  if (body.byteLength > MAX_AVATAR_BYTES) {
    return Response.json({ error: 'That image is too large. Try one under 2 MB.' }, { status: 413 });
  }

  try {
    const sql = requireSql();
    const previous = await sql.query(
      'select avatar_key from app.user_profiles where user_id = $1 limit 1',
      [user.id]
    );
    const oldKey = previous[0]?.avatar_key || null;

    const key = await putAvatar(user.id, new Uint8Array(body), contentType);
    await sql.query(
      `insert into app.user_profiles (user_id, email, display_name, avatar_key)
       values ($1, $2, $3, $4)
       on conflict (user_id) do update
         set avatar_key = excluded.avatar_key,
             updated_at = now()`,
      [user.id, String(user.email || '').trim().toLowerCase(), String(user.name || user.email || 'Student').trim() || 'Student', key]
    );
    if (oldKey && oldKey !== key) await deleteObject(oldKey);

    return Response.json(await getState(user), { headers: { 'cache-control': 'no-store' } });
  } catch (error) {
    console.error('[zmath] failed to upload avatar', error);
    return Response.json({ error: 'Your profile picture could not be uploaded.' }, { status: 500 });
  }
}

export async function DELETE() {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  try {
    const sql = requireSql();
    const rows = await sql.query(
      'select avatar_key from app.user_profiles where user_id = $1 limit 1',
      [user.id]
    );
    const oldKey = rows[0]?.avatar_key || null;
    await sql.query(
      'update app.user_profiles set avatar_key = null, updated_at = now() where user_id = $1',
      [user.id]
    );
    if (oldKey) {
      await deleteUserAvatars(user.id);
    }
    return Response.json(await getState(user), { headers: { 'cache-control': 'no-store' } });
  } catch (error) {
    console.error('[zmath] failed to remove avatar', error);
    return Response.json({ error: 'Your profile picture could not be removed.' }, { status: 500 });
  }
}
