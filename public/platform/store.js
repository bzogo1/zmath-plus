/* Z-Math platform store.
   Accounts are managed by Neon Auth and learning state is stored in Neon Postgres.
   localStorage is only a cache so the dashboard can paint quickly and course pages
   can record progress without blocking the UI. Public API: window.ZMStore */
(function () {
  'use strict';

  var CACHE = 'zmath:state:v1';
  var LEGACY_PROGRESS = 'zmath:progress:v1:';
  var LEGACY_SESSION = 'zmath:session:v1';
  var LEGACY_ACCOUNTS = 'zmath:accounts:v1';

  var state = {
    user: null,
    progress: blankProgress(),
    settings: { dailyGoal: 20 },
    ready: false,
    dirty: false,
    remoteAvailable: true,
    saveTimer: null,
    saving: false,
    saveAgain: false,
    initPromise: null,
    migrationAttempted: false,
  };

  function blankProgress() {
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
    var sections = isObject(value) ? value : {};
    Object.keys(sections).forEach(function (id) {
      var entry = sections[id];
      if (!isObject(entry)) {
        sections[id] = { at: nowISO(), seconds: 0 };
        return;
      }
      entry.at = entry.at || nowISO();
      entry.seconds = Math.max(0, Number(entry.seconds) || 0);
    });
    return sections;
  }

  function normalizeUnitEvidence(unit) {
    if (!isObject(unit)) return null;
    // Old versions let students tick a unit off by hand. Completion now has
    // to be earned through reading and a checkpoint, so discard the flag.
    delete unit.done;
    delete unit.doneAt;
    unit.read = isObject(unit.read) ? unit.read : {};
    unit.read.sections = normalizeSections(unit.read.sections);
    unit.read.required = Array.isArray(unit.read.required)
      ? unit.read.required.filter(function (id) { return typeof id === 'string'; })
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

  function normalizeProgress(value) {
    var progress = isObject(value) ? value : blankProgress();
    progress.version = 2;
    if (!progress.createdAt) progress.createdAt = new Date().toISOString();
    progress.courses = isObject(progress.courses) ? progress.courses : {};
    Object.keys(progress.courses).forEach(function (courseId) {
      var course = progress.courses[courseId];
      if (!isObject(course)) {
        delete progress.courses[courseId];
        return;
      }
      course.units = isObject(course.units) ? course.units : {};
      Object.keys(course.units).forEach(function (unitId) {
        var unit = normalizeUnitEvidence(course.units[unitId]);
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
    var settings = isObject(value) ? value : isObject(progress && progress.settings) ? progress.settings : {};
    if (!settings.dailyGoal) settings.dailyGoal = (progress && progress.settings && progress.settings.dailyGoal) || 20;
    return settings;
  }

  function readJSON(key, fallback) {
    try {
      var value = JSON.parse(localStorage.getItem(key));
      return value == null ? fallback : value;
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function remove(key) {
    try { localStorage.removeItem(key); } catch (e) {}
  }

  function normEmail(email) {
    return String(email || '').trim().toLowerCase();
  }

  function dateKey(date) {
    var d = date || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function dayKey(offset) {
    var d = new Date();
    d.setDate(d.getDate() + offset);
    return dateKey(d);
  }

  function nowISO() {
    return new Date().toISOString();
  }

  function initials(name) {
    var parts = String(name || '?').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function withInitials(user) {
    if (!user) return null;
    user.initials = initials(user.name || user.email);
    return user;
  }

  function blankState() {
    state.user = null;
    state.progress = blankProgress();
    state.settings = { dailyGoal: 20 };
    state.progress.settings = state.settings;
    state.dirty = false;
  }

  function writeCompatibilitySession() {
    if (!state.user) {
      remove(LEGACY_SESSION);
      return;
    }
    writeJSON(LEGACY_SESSION, { email: state.user.email, name: state.user.name, at: nowISO() });
  }

  function writeCache() {
    if (!state.user) {
      remove(CACHE);
      writeCompatibilitySession();
      return;
    }
    writeJSON(CACHE, {
      user: state.user,
      progress: state.progress,
      settings: state.settings,
      savedAt: nowISO(),
    });
    writeCompatibilitySession();
  }

  function loadCache() {
    var cached = readJSON(CACHE, null);
    if (!cached || !cached.user) return false;
    state.user = withInitials(cached.user);
    state.progress = normalizeProgress(cached.progress);
    state.settings = normalizeSettings(cached.settings, state.progress);
    state.progress.settings = state.settings;
    state.dirty = false;
    writeCompatibilitySession();
    return true;
  }

  function clearAuthCaches() {
    blankState();
    remove(CACHE);
    remove(LEGACY_SESSION);
    remove(LEGACY_ACCOUNTS);
  }

  function isBlank(progress) {
    progress = normalizeProgress(progress);
    return !Object.keys(progress.courses || {}).length &&
      !Object.keys(progress.days || {}).length &&
      !(progress.sessions || []).length;
  }

  async function api(path, options) {
    options = options || {};
    options.credentials = 'same-origin';
    options.headers = Object.assign({ 'content-type': 'application/json' }, options.headers || {});
    try {
      var response = await fetch(path, options);
      var data = null;
      try { data = await response.json(); } catch (e) {}
      return { ok: response.ok, status: response.status, data: data };
    } catch (e) {
      return { ok: false, status: 0, data: null, networkError: true };
    }
  }

  function applyRemote(data) {
    state.user = withInitials(data.user);
    state.progress = normalizeProgress(data.progress);
    state.settings = normalizeSettings(data.settings, state.progress);
    state.progress.settings = state.settings;
    state.dirty = false;
    state.ready = true;
    state.remoteAvailable = true;
    writeCache();
  }

  async function refreshRemote() {
    var result = await api('/api/state/');
    if (result.ok && result.data && result.data.user) {
      applyRemote(result.data);
      return true;
    }
    if (result.status === 401) {
      clearAuthCaches();
      state.ready = true;
      state.remoteAvailable = true;
      return false;
    }
    state.remoteAvailable = false;
    state.ready = true;
    return !!state.user;
  }

  function progressPayload() {
    return {
      progress: state.progress,
      settings: state.settings,
    };
  }

  async function flushSave() {
    if (!state.user || !state.dirty || state.saving) {
      if (state.dirty && state.saving) state.saveAgain = true;
      return;
    }
    state.saving = true;
    var result = await api('/api/state/', {
      method: 'PUT',
      body: JSON.stringify(progressPayload()),
    });
    state.saving = false;
    if (result.ok) {
      state.dirty = false;
      writeCache();
    } else if (result.status === 401) {
      clearAuthCaches();
    }
    if (state.dirty || state.saveAgain) {
      state.saveAgain = false;
      scheduleSave(250);
    }
  }

  function scheduleSave(delay) {
    if (!state.user) return;
    state.dirty = true;
    writeCache();
    if (!state.ready) return;
    clearTimeout(state.saveTimer);
    state.saveTimer = setTimeout(flushSave, delay || 450);
  }

  function persist() {
    scheduleSave(450);
  }

  async function putState(payload) {
    return api('/api/state/', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  async function migrateLegacyProgress(email) {
    if (state.migrationAttempted) return false;
    state.migrationAttempted = true;
    email = normEmail(email || (state.user && state.user.email));
    if (!email) return false;
    var key = LEGACY_PROGRESS + email;
    var legacy = readJSON(key, null);
    if (!legacy || typeof legacy !== 'object') return false;
    if (!isBlank(state.progress)) return false;
    var progress = normalizeProgress(legacy);
    var settings = normalizeSettings(progress.settings, progress);
    var result = await putState({ progress: progress, settings: settings });
    if (!result.ok) return false;
    remove(key);
    state.progress = progress;
    state.settings = settings;
    state.progress.settings = settings;
    state.dirty = false;
    writeCache();
    return true;
  }

  async function init() {
    if (!state.initPromise) {
      loadCache();
      state.initPromise = (async function () {
        var localUser = state.user;
        var result = await api('/api/state/');

        if (result.ok && result.data && result.data.user) {
          var sameUser = !localUser || localUser.id === result.data.user.id || normEmail(localUser.email) === normEmail(result.data.user.email);
          var preferLocal = sameUser && localUser && state.dirty;
          if (preferLocal) {
            state.ready = true;
            state.remoteAvailable = true;
            writeCache();
            await flushSave();
          } else {
            applyRemote(result.data);
          }
          if (state.user) await migrateLegacyProgress();
          return !!state.user;
        }

        if (result.status === 401) {
          clearAuthCaches();
          state.ready = true;
          state.remoteAvailable = true;
          return false;
        }

        state.remoteAvailable = false;
        state.ready = true;
        if (localUser) writeCache();
        return !!state.user;
      })();
    }
    return state.initPromise;
  }

  function authError(data, fallback) {
    if (!data) return fallback;
    var message = data.message || data.error || data.error_description || '';
    var code = data.code || '';
    if (code === 'USER_ALREADY_EXISTS' || /already exists|already registered/i.test(message)) {
      return 'An account with this email already exists. Sign in instead.';
    }
    if (/invalid email or password|invalid credentials/i.test(message)) return 'That email or password does not match.';
    if (/email.*verified|verify/i.test(message)) return 'Check your email to verify your account, then sign in.';
    return message || fallback;
  }

  async function finishAuth(email) {
    var remote = await refreshRemote();
    if (remote && email) {
      var imported = await migrateLegacyProgress(email);
      if (imported) await refreshRemote();
    }
    return remote;
  }

  async function signUp(name, email, password) {
    name = String(name || '').trim();
    email = normEmail(email);
    password = String(password || '');
    if (name.length < 2) return { ok: false, error: 'Enter your full name.' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { ok: false, error: 'Enter a valid email address.' };
    if (password.length < 8) return { ok: false, error: 'Use at least 8 characters for your password.' };

    var result = await api('/api/auth/sign-up/email/', {
      method: 'POST',
      body: JSON.stringify({ name: name, email: email, password: password }),
    });
    if (!result.ok) return { ok: false, error: authError(result.data, 'The account could not be created.') };
    var remote = await finishAuth(email);
    if (!remote) return { ok: false, error: 'The account was created, but the session could not be started. Sign in to continue.' };
    return { ok: true, user: state.user };
  }

  async function signIn(email, password, remember) {
    email = normEmail(email);
    var result = await api('/api/auth/sign-in/email/', {
      method: 'POST',
      body: JSON.stringify({
        email: email,
        password: String(password || ''),
        rememberMe: remember !== false,
      }),
    });
    if (!result.ok) return { ok: false, error: authError(result.data, 'Sign-in failed. Check your email and password.') };
    var remote = await finishAuth(email);
    if (!remote) return { ok: false, error: 'Signed in, but your dashboard data could not be loaded.' };
    return { ok: true, user: state.user };
  }

  function defaultGoogleCallback() {
    try {
      return new URL('../dashboard/', window.location.href).href;
    } catch (e) {
      return '/dashboard/';
    }
  }

  async function signInWithGoogle(callbackURL) {
    var result = await api('/api/auth/sign-in/social/', {
      method: 'POST',
      body: JSON.stringify({
        provider: 'google',
        callbackURL: callbackURL || defaultGoogleCallback(),
        disableRedirect: true,
      }),
    });
    if (!result.ok) return { ok: false, error: authError(result.data, 'Google sign-in could not be started.') };
    var url = result.data && (result.data.url || result.data.redirectUrl);
    if (!url) return { ok: false, error: 'Google did not return a sign-in URL.' };
    window.location.assign(url);
    return { ok: true, redirect: true };
  }

  async function signOut() {
    try {
      if (state.user && state.dirty) await flushSave();
      await api('/api/auth/sign-out/', { method: 'POST', body: '{}' });
    } catch (e) {}
    clearTimeout(state.saveTimer);
    clearAuthCaches();
    state.ready = true;
    state.remoteAvailable = true;
  }

  async function updateProfile(patch) {
    if (!state.user) return { ok: false, error: 'You are not signed in.' };
    var name = String((patch && patch.name) || '').trim();
    if (name.length < 2) return { ok: false, error: 'Enter at least 2 characters.' };
    var result = await api('/api/me/', {
      method: 'PATCH',
      body: JSON.stringify({ name: name }),
    });
    if (!result.ok) return { ok: false, error: authError(result.data, 'Your profile could not be updated.') };
    if (result.data && result.data.user) {
      state.user = withInitials(result.data.user);
      state.progress = normalizeProgress(result.data.progress || state.progress);
      state.settings = normalizeSettings(result.data.settings, state.progress);
      state.progress.settings = state.settings;
      writeCache();
    } else {
      state.user.name = name;
      state.user.initials = initials(name);
      writeCache();
    }
    return { ok: true, user: state.user };
  }

  function canvasToBlob(canvas, type, quality) {
    return new Promise(function (resolve) {
      canvas.toBlob(resolve, type, quality);
    });
  }

  async function compressAvatar(file) {
    if (!file || !file.type || file.type.indexOf('image/') !== 0) {
      throw new Error('Choose an image file.');
    }
    var url = URL.createObjectURL(file);
    try {
      var img = await new Promise(function (resolve, reject) {
        var image = new Image();
        image.onload = function () { resolve(image); };
        image.onerror = function () { reject(new Error('That image could not be read.')); };
        image.src = url;
      });
      var max = 512;
      var scale = Math.min(1, max / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
      var canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
      canvas.height = Math.max(1, Math.round((img.naturalHeight || 1) * scale));
      var ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      var blob = await canvasToBlob(canvas, 'image/webp', 0.85);
      if (!blob || blob.type !== 'image/webp') {
        blob = await canvasToBlob(canvas, 'image/jpeg', 0.85);
      }
      if (!blob) throw new Error('That image could not be processed.');
      return blob;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async function uploadAvatar(file) {
    if (!state.user) return { ok: false, error: 'You are not signed in.' };
    var blob;
    try {
      blob = await compressAvatar(file);
    } catch (e) {
      return { ok: false, error: e && e.message ? e.message : 'That image could not be read.' };
    }
    var result = await api('/api/me/avatar/', {
      method: 'POST',
      headers: { 'content-type': blob.type || 'image/jpeg' },
      body: blob,
    });
    if (!result.ok) return { ok: false, error: authError(result.data, 'Your profile picture could not be uploaded.') };
    if (result.data && result.data.user) applyRemote(result.data);
    return { ok: true, user: state.user };
  }

  async function removeAvatar() {
    if (!state.user) return { ok: false, error: 'You are not signed in.' };
    var result = await api('/api/me/avatar/', { method: 'DELETE', body: '{}' });
    if (!result.ok) return { ok: false, error: authError(result.data, 'Your profile picture could not be removed.') };
    if (result.data && result.data.user) applyRemote(result.data);
    return { ok: true, user: state.user };
  }

  async function deleteAccount() {
    if (!state.user) return { ok: false, error: 'You are not signed in.' };
    var result = await api('/api/me/', { method: 'DELETE' });
    if (!result.ok) return { ok: false, error: authError(result.data, 'Your account could not be deleted.') };
    clearTimeout(state.saveTimer);
    clearAuthCaches();
    state.ready = true;
    state.remoteAvailable = true;
    return { ok: true };
  }

  async function activity(start, end) {
    if (!state.user) return null;
    var query = start && end
      ? '?start=' + encodeURIComponent(start) + '&end=' + encodeURIComponent(end)
      : '';
    var result = await api('/api/activity/' + query);
    if (!result.ok || !result.data || !Array.isArray(result.data.days)) return null;
    return result.data;
  }

  function currentUser() {
    return state.user;
  }

  function getProgress() {
    if (!state.user) return blankProgress();
    return state.progress;
  }

  function saveProgress(progress) {
    if (!state.user) return false;
    state.progress = normalizeProgress(progress);
    state.settings = normalizeSettings(state.progress.settings, state.progress);
    state.progress.settings = state.settings;
    persist();
    return true;
  }

  function touchCourse(courseId, unitId) {
    if (!state.user || !courseId) return;
    var progress = state.progress;
    var course = progress.courses[courseId] || {};
    var at = nowISO();
    course.pinned = true;
    course.archived = false;
    course.opened = (course.opened || 0) + 1;
    course.openedAt = course.openedAt || at;
    course.lastAt = at;
    course.units = isObject(course.units) ? course.units : {};
    if (unitId) {
      var unit = course.units[unitId] || {};
      unit.seen = true;
      unit.seenAt = unit.seenAt || at;
      unit.lastAt = at;
      course.units[unitId] = unit;
      course.lastUnit = unitId;
    }
    progress.courses[courseId] = course;
    persist();
  }

  function pinCourse(courseId, pinned) {
    if (!state.user) return;
    var progress = state.progress;
    var course = progress.courses[courseId] || { units: {} };
    course.pinned = pinned !== false;
    if (course.pinned) course.archived = false;
    if (!course.openedAt) course.openedAt = nowISO();
    progress.courses[courseId] = course;
    persist();
  }

  function archiveCourse(courseId, archived) {
    if (!state.user || !courseId) return;
    var progress = state.progress;
    var course = progress.courses[courseId] || { units: {} };
    course.archived = archived !== false;
    course.pinned = !course.archived;
    progress.courses[courseId] = course;
    persist();
  }

  function lessonUnit(courseId, unitId) {
    var progress = state.progress;
    var course = progress.courses[courseId] || { units: {} };
    course.units = isObject(course.units) ? course.units : {};
    var unit = course.units[unitId] || {};
    course.units[unitId] = unit;
    progress.courses[courseId] = course;
    return { course: course, unit: unit };
  }

  function bumpMinutes(courseId, minutes) {
    if (!minutes) return;
    var progress = state.progress;
    var key = dateKey();
    var day = progress.days[key] || { questions: 0, correct: 0, minutes: 0, sessions: 0 };
    day.minutes = Math.round(((day.minutes || 0) + minutes) * 100) / 100;
    progress.days[key] = day;
    if (courseId) {
      var course = progress.courses[courseId] || { units: {} };
      course.minutes = Math.round(((course.minutes || 0) + minutes) * 100) / 100;
      progress.courses[courseId] = course;
    }
  }

  function markLessonSection(courseId, unitId, sectionId, requiredIds, requiresCheck, seconds) {
    if (!state.user || !courseId || !unitId || !sectionId) return false;
    var pair = lessonUnit(courseId, unitId);
    var course = pair.course;
    var unit = pair.unit;
    if (!isObject(unit.read)) unit.read = { sections: {}, required: [], seconds: 0 };
    unit.read.sections = isObject(unit.read.sections) ? unit.read.sections : {};
    if (!unit.read.sections[sectionId]) {
      unit.read.sections[sectionId] = { at: nowISO(), seconds: Math.max(0, Math.round(seconds || 0)) };
    }
    if (Array.isArray(requiredIds) && requiredIds.length) unit.read.required = requiredIds.slice();
    unit.requiresCheck = !!requiresCheck;
    unit.seen = true;
    unit.seenAt = unit.seenAt || nowISO();
    course.pinned = true;
    course.archived = false;
    course.lastAt = nowISO();
    course.lastUnit = unitId;
    // Time is credited by addReadingTime on a heartbeat while the lesson is open,
    // not here, so a section mark cannot double-count the same minutes.
    persist();
    return true;
  }

  function addReadingTime(courseId, unitId, seconds) {
    if (!state.user || !courseId || !unitId || !seconds) return;
    var pair = lessonUnit(courseId, unitId);
    if (!isObject(pair.unit.read)) pair.unit.read = { sections: {}, required: [], seconds: 0 };
    pair.unit.read.seconds = Math.max(0, Number(pair.unit.read.seconds) || 0) + Math.max(0, Math.round(seconds));
    pair.course.lastAt = nowISO();
    bumpMinutes(courseId, Math.max(0, Number(seconds) || 0) / 60);
    persist();
  }

  function recordLessonCheck(courseId, unitId, result) {
    if (!state.user || !courseId || !unitId) return false;
    var pair = lessonUnit(courseId, unitId);
    var unit = pair.unit;
    var total = Math.max(0, Number(result && result.total) || 0);
    var correct = Math.max(0, Math.min(total, Number(result && result.correct) || 0));
    var pct = total ? Math.round((correct / total) * 100) : 0;
    var passed = !!(result && result.passed) || (total > 0 && correct / total >= 0.7);
    if (!isObject(unit.checkpoint)) {
      unit.checkpoint = { attempts: 0, correct: 0, total: 0, best: 0, passed: false, at: null, history: [] };
    }
    var check = unit.checkpoint;
    check.attempts = (Number(check.attempts) || 0) + 1;
    check.correct = correct;
    check.total = total;
    check.best = Math.max(Number(check.best) || 0, pct);
    check.passed = !!check.passed || passed;
    check.at = nowISO();
    check.history = [{ at: check.at, correct: correct, total: total, passed: passed }].concat(check.history || []).slice(0, 12);
    unit.seen = true;
    unit.requiresCheck = true;
    pair.course.pinned = true;
    pair.course.archived = false;
    pair.course.lastAt = nowISO();
    pair.course.lastUnit = unitId;
    persist();
    return { passed: passed, pct: pct };
  }

  function unitEvidence(entry) {
    entry = isObject(entry) ? entry : {};
    var read = isObject(entry.read) ? entry.read : {};
    var sections = isObject(read.sections) ? read.sections : {};
    var required = Array.isArray(read.required) ? read.required : [];
    var readCount = 0;
    if (required.length) {
      required.forEach(function (id) { if (sections[id]) readCount += 1; });
    } else {
      readCount = Object.keys(sections).length;
    }
    var readTotal = required.length || readCount;
    var readDone = readTotal > 0 && readCount >= readTotal;
    var check = isObject(entry.checkpoint) ? entry.checkpoint : null;
    var passed = !!(check && check.passed);
    var needsCheck = !!entry.requiresCheck;
    return {
      readDone: readDone,
      readCount: readCount,
      readTotal: readTotal,
      readPct: readTotal ? Math.round((readCount / readTotal) * 100) : 0,
      readSeconds: Math.max(0, Number(read.seconds) || 0),
      check: check,
      passed: passed,
      needsCheck: needsCheck,
      mastered: readDone && (!needsCheck || passed),
    };
  }

  function recordAnswer(info) {
    if (!state.user) return;
    var progress = state.progress;
    var at = nowISO();
    var key = dateKey();
    var day = progress.days[key] || { questions: 0, correct: 0, minutes: 0, sessions: 0 };
    day.questions += 1;
    if (info.correct) day.correct += 1;
    progress.days[key] = day;

    var record = {
      at: at,
      courseId: info.courseId || null,
      unitId: info.unitId || null,
      topic: info.topic || '',
      questionId: info.questionId || '',
      source: info.source || 'practice',
      correct: !!info.correct,
    };
    progress.answers = Array.isArray(progress.answers) ? progress.answers : [];
    progress.answers.unshift(record);
    progress.answers = progress.answers.slice(0, 200);

    if (info.courseId) {
      var course = progress.courses[info.courseId] || { units: {} };
      course.units = isObject(course.units) ? course.units : {};
      course.attempts = (course.attempts || 0) + 1;
      course.correct = (course.correct || 0) + (info.correct ? 1 : 0);
      course.lastAt = at;
      course.pinned = true;
      course.archived = false;
      if (info.unitId) {
        var unit = course.units[info.unitId] || {};
        unit.attempts = (unit.attempts || 0) + 1;
        unit.correct = (unit.correct || 0) + (info.correct ? 1 : 0);
        unit.practiced = true;
        unit.lastAt = at;
        unit.answers = Array.isArray(unit.answers) ? unit.answers : [];
        unit.answers.unshift(record);
        unit.answers = unit.answers.slice(0, 30);
        course.units[info.unitId] = unit;
      }
      progress.courses[info.courseId] = course;
    }
    persist();
  }

  function recordSession(info) {
    if (!state.user) return;
    var progress = state.progress;
    var minutes = Math.max(0, Math.round((info.seconds || 0) / 6) / 10);
    var session = {
      at: nowISO(),
      courseId: info.courseId || null,
      label: info.label || 'Practice',
      total: info.total || 0,
      correct: info.correct || 0,
      seconds: info.seconds || 0,
    };
    progress.sessions.unshift(session);
    progress.sessions = progress.sessions.slice(0, 60);
    var key = dateKey();
    var day = progress.days[key] || { questions: 0, correct: 0, minutes: 0, sessions: 0 };
    day.minutes = Math.round(((day.minutes || 0) + minutes) * 10) / 10;
    day.sessions = (day.sessions || 0) + 1;
    progress.days[key] = day;
    if (info.courseId) {
      var course = progress.courses[info.courseId] || { units: {} };
      course.minutes = Math.round(((course.minutes || 0) + minutes) * 10) / 10;
      course.sessions = (course.sessions || 0) + 1;
      progress.courses[info.courseId] = course;
    }
    persist();
  }

  function addMinutes(courseId, minutes) {
    if (!state.user || !minutes) return;
    var progress = state.progress;
    var key = dateKey();
    var day = progress.days[key] || { questions: 0, correct: 0, minutes: 0, sessions: 0 };
    day.minutes = Math.round(((day.minutes || 0) + minutes) * 10) / 10;
    progress.days[key] = day;
    if (courseId) {
      var course = progress.courses[courseId] || { units: {} };
      course.minutes = Math.round(((course.minutes || 0) + minutes) * 10) / 10;
      progress.courses[courseId] = course;
    }
    persist();
  }

  function setDailyGoal(goal) {
    if (!state.user) return;
    state.progress.settings.dailyGoal = Math.max(5, Math.min(200, Number(goal) || 20));
    state.settings = state.progress.settings;
    persist();
  }

  function stats() {
    var progress = state.user ? state.progress : blankProgress();
    var days = progress.days || {};
    var today = days[dateKey()] || { questions: 0, correct: 0, minutes: 0 };
    var questions = 0;
    var correct = 0;
    var minutes = 0;
    Object.keys(days).forEach(function (key) {
      var day = days[key] || {};
      questions += day.questions || 0;
      correct += day.correct || 0;
      minutes += day.minutes || 0;
    });

    var streak = 0;
    var cursor = today.questions > 0 ? 0 : -1;
    while (true) {
      var key = dayKey(cursor);
      var day = days[key];
      if (day && day.questions > 0) {
        streak++;
        cursor--;
      } else {
        break;
      }
      if (streak > 3650) break;
    }

    var week = [];
    for (var i = 6; i >= 0; i--) {
      var dk = dayKey(-i);
      var d = days[dk] || { questions: 0, correct: 0, minutes: 0 };
      var date = new Date();
      date.setDate(date.getDate() - i);
      week.push({
        key: dk,
        label: ['S', 'M', 'T', 'W', 'T', 'F', 'S'][date.getDay()],
        date: date.toLocaleDateString(undefined, { weekday: 'short' }),
        questions: d.questions || 0,
        correct: d.correct || 0,
        minutes: d.minutes || 0,
      });
    }

    var courses = progress.courses || {};
    var courseStats = {};
    var lastCourse = null;
    Object.keys(courses).forEach(function (id) {
      var course = courses[id] || {};
      courseStats[id] = {
        attempts: course.attempts || 0,
        correct: course.correct || 0,
        minutes: course.minutes || 0,
        lastAt: course.lastAt || null,
        lastUnit: course.lastUnit || null,
        pinned: !!course.pinned,
        archived: !!course.archived,
        units: course.units || {},
      };
      if (!course.archived && (!lastCourse || (course.lastAt || '') > (courses[lastCourse].lastAt || ''))) lastCourse = id;
    });

    return {
      progress: progress,
      questions: questions,
      correct: correct,
      accuracy: questions ? Math.round((correct / questions) * 100) : 0,
      minutes: Math.round(minutes),
      today: today,
      goal: (progress.settings && progress.settings.dailyGoal) || 20,
      streak: streak,
      week: week,
      courseStats: courseStats,
      lastCourse: lastCourse,
      questionLog: (progress.answers || []).slice(0, 16),
    };
  }

  function courseProgress(entry, totalUnits) {
    var units = (entry && entry.units) || {};
    var seen = 0;
    var opened = 0;
    var readDone = 0;
    var mastered = 0;
    var readCount = 0;
    var readTotal = 0;
    Object.keys(units).forEach(function (id) {
      var unit = units[id] || {};
      var evidence = unitEvidence(unit);
      if (unit.seen || unit.practiced || unit.attempts || evidence.readCount) seen++;
      if (unit.seen || evidence.readCount) opened++;
      if (evidence.readDone) readDone++;
      if (evidence.mastered) mastered++;
      readCount += evidence.readCount;
      readTotal += evidence.readTotal;
    });
    var total = Math.max(1, totalUnits || 1);
    return {
      seen: Math.min(seen, total),
      opened: Math.min(opened, total),
      done: Math.min(mastered, total),
      mastered: Math.min(mastered, total),
      read: Math.min(readDone, total),
      total: totalUnits || 0,
      pct: Math.min(100, Math.round((mastered / total) * 100)),
      // Course reading is measured in completed units, matching the "units read" label.
      readPct: Math.min(100, Math.round((readDone / total) * 100)),
      attempts: (entry && entry.attempts) || 0,
      correct: (entry && entry.correct) || 0,
      accuracy: entry && entry.attempts ? Math.round((entry.correct / entry.attempts) * 100) : 0,
    };
  }

  function exportData() {
    return {
      exportedAt: nowISO(),
      app: 'Z-Math',
      version: 1,
      user: state.user,
      progress: state.user ? state.progress : null,
      settings: state.settings,
    };
  }

  function resetProgress() {
    if (!state.user) return;
    state.progress = blankProgress();
    state.settings = { dailyGoal: 20 };
    state.progress.settings = state.settings;
    persist();
  }

  function getAnswers() {
    return state.user && Array.isArray(state.progress.answers) ? state.progress.answers.slice() : [];
  }

  function flushNow() {
    return flushSave();
  }

  loadCache();
  init();

  if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', function () {
      if (state.user && state.dirty) flushSave();
    });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden' && state.user && state.dirty) flushSave();
    });
  }

  window.ZMStore = {
    init: init,
    flush: flushNow,
    currentUser: currentUser,
    signUp: signUp,
    signIn: signIn,
    signInWithGoogle: signInWithGoogle,
    signOut: signOut,
    updateProfile: updateProfile,
    uploadAvatar: uploadAvatar,
    removeAvatar: removeAvatar,
    deleteAccount: deleteAccount,
    getProgress: getProgress,
    activity: activity,
    saveProgress: saveProgress,
    touchCourse: touchCourse,
    pinCourse: pinCourse,
    archiveCourse: archiveCourse,
    markLessonSection: markLessonSection,
    addReadingTime: addReadingTime,
    recordLessonCheck: recordLessonCheck,
    unitEvidence: unitEvidence,
    getAnswers: getAnswers,
    recordAnswer: recordAnswer,
    recordSession: recordSession,
    addMinutes: addMinutes,
    setDailyGoal: setDailyGoal,
    stats: stats,
    courseProgress: courseProgress,
    exportData: exportData,
    resetProgress: resetProgress,
    dateKey: dateKey,
    dayKey: dayKey,
    initials: initials,
    isSignedIn: function () { return !!state.user; },
  };
})();
