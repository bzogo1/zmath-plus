import { requireSql } from './db.js';
import { deleteUserAvatars } from './storage.js';

export function blankProgress() {
  return {
    version: 2,
    createdAt: new Date().toISOString(),
    courses: {},
    days: {},
    sessions: [],
    answers: [],
    settings: { dailyGoal: 20 },
  };
}

function isObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value);
}

function normalizeSections(value) {
  const sections = isObject(value) ? value : {};
  Object.keys(sections).forEach((id) => {
    const entry = sections[id];
    if (!isObject(entry)) {
      sections[id] = { at: new Date().toISOString(), seconds: 0 };
      return;
    }
    entry.at = entry.at || new Date().toISOString();
    entry.seconds = Math.max(0, Number(entry.seconds) || 0);
  });
  return sections;
}

function normalizeUnitEvidence(unit) {
  if (!isObject(unit)) return null;
  // Manual "Mark done" flags are intentionally dropped: completion is derived
  // from read sections plus a passed checkpoint.
  delete unit.done;
  delete unit.doneAt;
  unit.read = isObject(unit.read) ? unit.read : {};
  unit.read.sections = normalizeSections(unit.read.sections);
  unit.read.required = Array.isArray(unit.read.required)
    ? unit.read.required.filter((id) => typeof id === 'string')
    : [];
  unit.read.seconds = Math.max(0, Number(unit.read.seconds) || 0);
  if (isObject(unit.checkpoint)) {
    unit.checkpoint.attempts = Math.max(0, Number(unit.checkpoint.attempts) || 0);
    unit.checkpoint.correct = Math.max(0, Number(unit.checkpoint.correct) || 0);
    unit.checkpoint.total = Math.max(0, Number(unit.checkpoint.total) || 0);
    unit.checkpoint.best = Math.max(0, Number(unit.checkpoint.best) || 0);
    unit.checkpoint.passed = !!unit.checkpoint.passed;
    unit.checkpoint.history = Array.isArray(unit.checkpoint.history) ? unit.checkpoint.history.slice(0, 12) : [];
  } else {
    unit.checkpoint = null;
  }
  unit.answers = Array.isArray(unit.answers) ? unit.answers.slice(0, 30) : [];
  unit.requiresCheck = !!unit.requiresCheck;
  return unit;
}

export function normalizeProgress(value) {
  const progress = isObject(value) ? value : blankProgress();
  progress.version = 2;
  if (!progress.createdAt) progress.createdAt = new Date().toISOString();
  progress.courses = isObject(progress.courses) ? progress.courses : {};
  Object.keys(progress.courses).forEach((courseId) => {
    const course = progress.courses[courseId];
    if (!isObject(course)) {
      delete progress.courses[courseId];
      return;
    }
    course.units = isObject(course.units) ? course.units : {};
    Object.keys(course.units).forEach((unitId) => {
      const unit = normalizeUnitEvidence(course.units[unitId]);
      if (!unit) delete course.units[unitId];
      else course.units[unitId] = unit;
    });
  });
  progress.days = isObject(progress.days) ? progress.days : {};
  progress.sessions = Array.isArray(progress.sessions) ? progress.sessions : [];
  progress.answers = Array.isArray(progress.answers)
    ? progress.answers.filter(isObject).slice(0, 200)
    : [];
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
    avatarUrl: profile?.avatar_key ? '/api/me/avatar/' : '',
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
     returning user_id, email, display_name, avatar_key, created_at, updated_at`,
    [authUser.id, email, name]
  );
  return rows[0] || null;
}

export async function getProfile(authUser) {
  const sql = requireSql();
  const rows = await sql.query(
    'select user_id, email, display_name, avatar_key, created_at, updated_at from app.user_profiles where user_id = $1 limit 1',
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

export async function getActivity(authUser, start, end) {
  const sql = requireSql();
  const rows = await sql.query(
    `select d.day_key as date,
            coalesce(nullif(d.day_value->>'questions', '')::int, 0) as questions,
            coalesce(nullif(d.day_value->>'correct', '')::int, 0) as correct,
            coalesce(nullif(d.day_value->>'minutes', '')::numeric, 0) as minutes,
            coalesce(nullif(d.day_value->>'sessions', '')::int, 0) as sessions
       from app.user_progress up
       cross join lateral jsonb_each(
         case
           when jsonb_typeof(up.data->'days') = 'object' then up.data->'days'
           else '{}'::jsonb
         end
       ) as d(day_key, day_value)
      where up.user_id = $1
        and d.day_key >= $2
        and d.day_key <= $3
      order by d.day_key asc`,
    [authUser.id, start, end]
  );
  return rows.map((row) => ({
    date: row.date,
    questions: Number(row.questions) || 0,
    correct: Number(row.correct) || 0,
    minutes: Number(row.minutes) || 0,
    sessions: Number(row.sessions) || 0,
  }));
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
  await deleteUserAvatars(authUser.id);
  await sql.query('delete from app.user_progress where user_id = $1', [authUser.id]);
  await sql.query('delete from app.user_settings where user_id = $1', [authUser.id]);
  await sql.query('delete from app.user_profiles where user_id = $1', [authUser.id]);
}

export async function deleteAccount(authUser) {
  const sql = requireSql();
  await sql.query('delete from neon_auth."user" where id = $1', [authUser.id]);
  await deleteUserData(authUser);
}
