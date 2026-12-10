import { requireSql } from './db.js';

export function blankProgress() {
  return {
    version: 1,
    createdAt: new Date().toISOString(),
    courses: {},
    days: {},
    sessions: [],
    settings: { dailyGoal: 20 },
  };
}

function isObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value);
}

export function normalizeProgress(value) {
  const progress = isObject(value) ? value : blankProgress();
  progress.version = 1;
  if (!progress.createdAt) progress.createdAt = new Date().toISOString();
  progress.courses = isObject(progress.courses) ? progress.courses : {};
  progress.days = isObject(progress.days) ? progress.days : {};
  progress.sessions = Array.isArray(progress.sessions) ? progress.sessions : [];
  progress.settings = isObject(progress.settings) ? progress.settings : { dailyGoal: 20 };
  if (!progress.settings.dailyGoal) progress.settings.dailyGoal = 20;
  return progress;
}

function normalizeSettings(value, progress) {
  const settings = isObject(value) ? value : isObject(progress?.settings) ? progress.settings : {};
  if (!settings.dailyGoal) settings.dailyGoal = progress?.settings?.dailyGoal || 20;
  return settings;
}

function initials(name) {
  const parts = String(name || '?').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function publicUser(authUser, profile) {
  const name = profile?.display_name || authUser.name || authUser.email || 'Student';
  return {
    id: authUser.id,
    name,
    email: authUser.email || profile?.email || '',
    createdAt: authUser.createdAt || profile?.created_at || null,
    initials: initials(name),
  };
}

export async function ensureProfile(authUser) {
  const sql = requireSql();
  const email = String(authUser.email || '').trim().toLowerCase();
  const name = String(authUser.name || email || 'Student').trim() || 'Student';
  const rows = await sql.query(
    `insert into app.user_profiles (user_id, email, display_name)
     values ($1, $2, $3)
     on conflict (user_id) do update
       set email = excluded.email,
           display_name = excluded.display_name,
           updated_at = now()
     returning user_id, email, display_name, created_at, updated_at`,
    [authUser.id, email, name]
  );
  return rows[0] || null;
}

export async function getProfile(authUser) {
  const sql = requireSql();
  const rows = await sql.query(
    'select user_id, email, display_name, created_at, updated_at from app.user_profiles where user_id = $1 limit 1',
    [authUser.id]
  );
  return rows[0] || null;
}

export async function getState(authUser) {
  const sql = requireSql();
  const profile = await ensureProfile(authUser);
  const [progressRows, settingsRows] = await Promise.all([
    sql.query('select data, version, updated_at from app.user_progress where user_id = $1 limit 1', [authUser.id]),
    sql.query('select data, updated_at from app.user_settings where user_id = $1 limit 1', [authUser.id]),
  ]);
  const progress = normalizeProgress(progressRows[0]?.data);
  const settings = normalizeSettings(settingsRows[0]?.data, progress);
  progress.settings = settings;
  return {
    user: publicUser(authUser, profile),
    progress,
    settings,
  };
}

export async function saveState(authUser, body = {}) {
  const sql = requireSql();
  const progress = normalizeProgress(body.progress);
  const settings = normalizeSettings(body.settings, progress);
  progress.settings = settings;

  await sql.query(
    `insert into app.user_progress (user_id, data, version, updated_at)
     values ($1, $2::jsonb, $3, now())
     on conflict (user_id) do update
       set data = excluded.data,
           version = excluded.version,
           updated_at = now()`,
    [authUser.id, JSON.stringify(progress), progress.version || 1]
  );

  await sql.query(
    `insert into app.user_settings (user_id, data, updated_at)
     values ($1, $2::jsonb, now())
     on conflict (user_id) do update
       set data = excluded.data,
           updated_at = now()`,
    [authUser.id, JSON.stringify(settings)]
  );

  return { ok: true };
}

export async function updateProfile(authUser, name) {
  const clean = String(name || '').trim();
  if (clean.length < 2) return { ok: false, error: 'Enter at least 2 characters.' };
  const sql = requireSql();
  await sql.query(
    `insert into app.user_profiles (user_id, email, display_name)
     values ($1, $2, $3)
     on conflict (user_id) do update
       set display_name = excluded.display_name,
           updated_at = now()`,
    [authUser.id, String(authUser.email || '').trim().toLowerCase(), clean]
  );
  return { ok: true };
}

export async function deleteUserData(authUser) {
  const sql = requireSql();
  await sql.query('delete from app.user_progress where user_id = $1', [authUser.id]);
  await sql.query('delete from app.user_settings where user_id = $1', [authUser.id]);
  await sql.query('delete from app.user_profiles where user_id = $1', [authUser.id]);
}

export async function deleteAccount(authUser) {
  const sql = requireSql();
  await sql.query('delete from neon_auth."user" where id = $1', [authUser.id]);
  await deleteUserData(authUser);
}
