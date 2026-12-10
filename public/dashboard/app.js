/* Z-Math student dashboard.
   A small client-side app: sidebar, overview, course library, practice engine,
   progress and settings. Accounts and progress sync through Neon. */
(function () {
  'use strict';

  var CATALOG = window.ZM_CATALOG;
  var QUESTIONS = window.ZM_PRACTICE;
  var STORE = window.ZMStore;
  if (!CATALOG || !QUESTIONS || !STORE) return;

  var sidebar = document.getElementById('sidebar');
  var scrim = document.getElementById('scrim');
  var titleEl = document.getElementById('topTitle');
  var actionsEl = document.getElementById('topActions');
  var view = document.getElementById('view');
  var toastEl = document.getElementById('toast');

  var user = null;
  var stats = null;
  var state = {
    filter: 'All',
    practice: { course: 'algebra-1', unit: 'all', length: 10 },
    session: null,
    activity: null,
    activityStatus: 'idle',
  };

  function startApp() {
  var ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4.5h6a3 3 0 0 1 3 3V21a3 3 0 0 0-3-3H4z"/><path d="M20 4.5h-5a3 3 0 0 0-3 3V21a3 3 0 0 1 3-3h5z"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M18.5 16.5 19 18l1.5.5-1.5.5-.5 1.5-.5-1.5L16.5 18l1.5-.5z"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
    flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22c4 0 6.5-2.4 6.5-5.8 0-3.2-2.3-5.5-4.2-7.7-.6 2-1.6 3-2.8 3.4C11.8 9 11 6 9 3.5c.2 3.4-3.5 5.8-3.5 10.7C5.5 18.6 8 22 12 22z"/></svg>',
    target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/></svg>',
    logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5"/><path d="M15 12H3"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 17v5"/><path d="M5 3h14l-2.5 6.5L20 12H4l3.5-2.5z"/></svg>',
    reset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>',
  };

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function siteUrl(path) {
    return '/' + String(path || '').replace(/^\//, '');
  }

  function courseUrl(courseId, unitId) {
    return siteUrl(courseId + '/') + (unitId ? '#' + unitId : '');
  }

  function parseRoute(raw) {
    var parts = raw.split('/').filter(Boolean);
    return { view: parts[0] || 'overview', param: decodeURIComponent(parts[1] || ''), sub: decodeURIComponent(parts[2] || '') };
  }

  function parseHash() {
    var legacyHash = (location.hash || '').replace(/^#\/?/, '');
    if (legacyHash) return parseRoute(legacyHash);
    var pathname = location.pathname.replace(/\/+$/, '');
    if (!pathname || pathname === '/dashboard') return { view: 'overview' };
    return parseRoute(pathname);
  }

  function routePath(route) {
    var base = {
      overview: '/dashboard',
      courses: '/courses',
      practice: '/practice',
      progress: '/progress',
      settings: '/settings',
      account: '/account',
      'my-courses': '/my-courses',
    }[route.view] || '/dashboard';
    if (route.param && (route.view === 'courses' || route.view === 'practice')) {
      base += '/' + encodeURIComponent(route.param);
      if (route.sub && route.view === 'practice') base += '/' + encodeURIComponent(route.sub);
    }
    return base;
  }

  function go(hash) {
    var route = parseRoute(String(hash || '').replace(/^#\/?/, ''));
    var path = routePath(route);
    if (location.pathname !== path || location.hash) history.pushState(null, '', path);
    sidebar.classList.remove('open');
    scrim.classList.remove('show');
    render();
  }

  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastEl._timer);
    toastEl._timer = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  }

  function fmtMinutes(value) {
    var raw = Math.max(0, Number(value) || 0);
    var m = Math.round(raw);
    if (raw > 0 && m === 0) return '<1 min';
    if (m < 60) return m + ' min';
    var h = Math.floor(m / 60);
    var rest = m % 60;
    return h + ' h' + (rest ? ' ' + rest + ' min' : '');
  }

  function fmtDate(iso) {
    if (!iso) return '—';
    var date = new Date(iso);
    var now = new Date();
    var today = STORE.dateKey(now);
    var key = STORE.dateKey(date);
    if (key === today) return 'Today';
    var yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    if (key === STORE.dateKey(yesterday)) return 'Yesterday';
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  function fmtTime(seconds) {
    var s = Math.max(0, Math.round(seconds || 0));
    if (s < 60) return s + 's';
    return Math.floor(s / 60) + 'm ' + String(s % 60).padStart(2, '0') + 's';
  }

  function stripTags(html) {
    return String(html || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  }

  function pinnedCourses() {
    return CATALOG.courses.filter(function (course) {
      var entry = stats.courseStats[course.id];
      return entry && entry.pinned;
    }).sort(function (a, b) {
      return (stats.courseStats[b.id].lastAt || '').localeCompare(stats.courseStats[a.id].lastAt || '');
    });
  }

  function progressFor(course) {
    return STORE.courseProgress(stats.courseStats[course.id], course.units.length);
  }

  function courseAccent(course) {
    return '--accent:' + course.color;
  }

  function greeting() {
    var h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  }

  function navItem(href, icon, label, active, badge) {
    return '<a class="nav-link' + (active ? ' active' : '') + '" href="' + href + '"' + (active ? ' aria-current="page"' : '') + '>' +
      (ICONS[icon] || '') + '<span>' + label + '</span>' +
      (badge ? '<span class="nav-badge">' + badge + '</span>' : '') + '</a>';
  }

  function renderSidebar(route) {
    var courses = pinnedCourses();
    var active = route.view;
    var courseLinks = courses.length
      ? courses.map(function (course) {
          var p = progressFor(course);
          var label = esc(course.short);
          return '<div class="sidebar-course-row">' +
            '<a class="sidebar-course" href="#/courses/' + course.id + '" title="' + esc(course.title) + '">' +
              '<span class="scourse-top"><i class="scourse-dot" style="background:' + course.color + '"></i>' +
              '<span class="scourse-name">' + label + '</span>' +
              (p.pct ? '<span class="scourse-pct">' + p.pct + '%</span>' : '') + '</span>' +
              '<span class="scourse-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + p.pct + '" aria-label="' + label + ' progress" title="' + p.done + ' of ' + p.total + ' units done"><i style="width:' + p.pct + '%"></i></span></a>' +
            '<button class="course-menu-trigger" type="button" data-action="course-menu" aria-label="Options for ' + label + '" aria-haspopup="menu" aria-expanded="false">' +
              '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>' +
            '</button>' +
            '<div class="course-menu" role="menu" aria-label="Options for ' + label + '">' +
              '<a role="menuitem" href="#/courses/' + course.id + '">Open course</a>' +
              '<a role="menuitem" href="#/practice/' + course.id + '">Practice</a>' +
              '<div class="course-menu-sep" role="separator"></div>' +
              '<button type="button" role="menuitem" data-action="archive-course" data-course="' + course.id + '">Archive</button>' +
              '<button type="button" role="menuitem" class="danger" data-action="remove-course" data-course="' + course.id + '">Remove</button>' +
            '</div>' +
          '</div>';
        }).join('')
      : '<p class="sidebar-empty">No courses yet. <a href="#/courses">Browse the library</a> to add one.</p>';

    sidebar.innerHTML =
      '<a class="brand" href="/dashboard">' +
        '<span class="brand-mark"><span class="brand-z" aria-hidden="true">Z</span><span class="brand-name">-Math</span></span>' +
        '<span class="brand-sub">Learning studio</span>' +
      '</a>' +
      '<div class="sidebar-scroll">' +
        '<p class="nav-label">Study</p>' +
        navItem('/dashboard', 'home', 'Dashboard', active === 'overview') +
        navItem('/courses', 'book', 'Courses', active === 'courses') +
        navItem('/practice', 'spark', 'Practice', active === 'practice', '∞') +
        navItem('/progress', 'chart', 'Progress', active === 'progress') +
        navItem(siteUrl(''), 'book', 'All course books', false) +
        navItem('/my-courses', 'book', 'My Courses', active === 'my-courses', courses.length || '') +
        courseLinks +
        '<p class="nav-label">Settings</p>' +
        navItem('/settings', 'gear', 'Settings', active === 'settings') +
        navItem('/account', 'user', 'Account', active === 'account') +
      '</div>' +
      '<div class="sidebar-foot">' +
        '<div class="sidebar-user">' +
          '<span class="avatar">' + (user.avatarUrl ? '<img src="' + esc(user.avatarUrl) + '" alt="">' : esc(user.initials)) + '</span>' +
          '<span class="who"><b>' + esc(user.name) + '</b><span>' + esc(user.email) + '</span></span>' +
          '<button class="icon-btn" type="button" data-action="signout" title="Sign out" aria-label="Sign out">' + ICONS.logout + '</button>' +
        '</div>' +
      '</div>';
  }

  function renderTop(route) {
    var crumb = 'Dashboard';
    if (route.view === 'courses') {
      var course = route.param ? CATALOG.get(route.param) : null;
      crumb = course ? course.short : 'Courses';
    } else if (route.view === 'practice') {
      crumb = state.session ? 'Practice session' : 'Practice';
    } else if (route.view === 'progress') {
      crumb = 'Progress';
    } else if (route.view === 'settings') {
      crumb = 'Settings';
    } else if (route.view === 'account') {
      crumb = 'Account';
    } else if (route.view === 'my-courses') {
      crumb = 'My Courses';
    }
    titleEl.textContent = crumb;
    actionsEl.innerHTML =
      '<span class="pill hide-sm" title="Current streak">' + ICONS.flame + '<span class="strong">' + stats.streak + '</span> day streak</span>' +
      '<span class="pill hide-sm" title="Daily question goal">' + ICONS.target + '<span class="strong">' + stats.today.questions + '</span>/' + stats.goal + ' today</span>' +
      '<a class="btn btn-sm" href="#/practice">' + ICONS.spark + 'Practice</a>';
  }

  /* ---------------- overview ---------------- */
  function courseCard(course) {
    var p = progressFor(course);
    var started = p.seen > 0 || p.attempts > 0;
    return '<a class="course-card" href="#/courses/' + course.id + '" style="' + courseAccent(course) + '">' +
      '<div class="course-top"><h3>' + esc(course.short) + '</h3></div>' +
      '<p class="course-blurb">' + esc(course.blurb) + '</p>' +
      '<div class="progressbar"><i style="width:' + p.pct + '%"></i></div>' +
      '<div class="course-foot"><span>' + (started ? p.pct + '% complete' : 'Not started') + '</span>' +
      '<span class="tag">' + course.units.length + ' units</span></div></a>';
  }

  function weekChart() {
    var max = Math.max.apply(null, stats.week.map(function (d) { return d.questions; }).concat([5]));
    return '<div class="week-chart">' + stats.week.map(function (day) {
      var h = Math.round((day.questions / max) * 100);
      return '<div class="week-col" title="' + day.date + ': ' + day.questions + ' questions">' +
        '<span class="week-val">' + (day.questions || '') + '</span>' +
        '<div class="week-track"><i class="week-bar' + (day.questions ? '' : ' empty') + '" style="height:' + Math.max(day.questions ? 6 : 2, h) + '%"></i></div>' +
        '<span class="week-day">' + day.label + '</span></div>';
    }).join('') + '</div>';
  }

  function recommendedCourse() {
    var touched = Object.keys(stats.courseStats).filter(function (id) {
      return stats.courseStats[id].attempts >= 3 && QUESTIONS.forCourse(id).length;
    });
    if (touched.length) {
      touched.sort(function (a, b) {
        var aa = stats.courseStats[a], bb = stats.courseStats[b];
        return (aa.correct / aa.attempts) - (bb.correct / bb.attempts);
      });
      return CATALOG.get(touched[0]);
    }
    var pinned = pinnedCourses();
    if (pinned.length) return pinned[0];
    return CATALOG.get('algebra-1');
  }

  function practiceNext() {
    var course = recommendedCourse();
    var gens = QUESTIONS.forCourse(course.id).slice(0, 3);
    var rows = gens.map(function (gen) {
      return '<button class="rec-row" type="button" data-action="start" data-course="' + course.id + '" data-topic="' + gen.id + '" data-length="5">' +
        '<span class="rec-info"><b>' + esc(gen.topic) + '</b><span>' + esc(CATALOG.unitLabel(course, gen.unit)) + '</span></span>' +
        '<span class="rec-go">5 questions ' + ICONS.arrow + '</span></button>';
    }).join('');
    return '<div class="card panel rec-panel" style="' + courseAccent(course) + '">' +
      '<div class="panel-head"><span class="eyebrow">Recommended</span>' +
      '<a class="link-arrow" href="#/practice/' + course.id + '">Open practice</a></div>' +
      '<h2 class="panel-title">' + esc(course.short) + '</h2>' +
      '<p class="panel-sub">' + (stats.courseStats[course.id] && stats.courseStats[course.id].attempts
        ? 'A short set from this course. Keep the streak moving.'
        : 'A gentle five-question start in this course.') + '</p>' +
      rows + '</div>';
  }

  function overviewHTML() {
    var myCourses = pinnedCourses();
    var suggestions = myCourses.length ? myCourses.slice(0, 4) : ['algebra-1', 'geometry', 'ap-statistics', 'ap-calculus-ab'].map(CATALOG.get).filter(Boolean);
    var lastId = stats.lastCourse && CATALOG.get(stats.lastCourse) ? stats.lastCourse : null;
    var continueHTML;
    if (lastId) {
      var course = CATALOG.get(lastId);
      var entry = stats.progress.courses[lastId] || {};
      var p = progressFor(course);
      var unitLabel = entry.lastUnit ? CATALOG.unitLabel(course, entry.lastUnit) : (course.units[0] ? 'Unit 1 · ' + course.units[0].name : 'Start the book');
      continueHTML = '<article class="card continue-card" style="' + courseAccent(course) + '">' +
        '<div><div class="continue-head"><span class="course-chip"><i></i>Continue learning</span></div>' +
        '<h2 class="continue-title">' + esc(course.title) + '</h2>' +
        '<p class="continue-unit">' + esc(unitLabel) + '</p></div>' +
        '<div class="continue-foot"><div class="continue-progress"><div class="progress-meta"><span>' + p.pct + '% of the course map</span><span>' + p.seen + ' / ' + p.total + ' units opened</span></div>' +
        '<div class="progressbar"><i style="width:' + p.pct + '%"></i></div></div>' +
        '<a class="btn btn-sm" href="' + courseUrl(course.id, entry.lastUnit || (course.units[0] && course.units[0].id)) + '" data-action="open-course" data-course="' + course.id + '" data-unit="' + esc(entry.lastUnit || '') + '">Resume ' + ICONS.arrow + '</a>' +
        '<a class="btn btn-sm btn-ghost" href="#/practice/' + course.id + '">Practice</a></div></article>';
    } else {
      var first = CATALOG.get('algebra-1');
      continueHTML = '<article class="card continue-card" style="' + courseAccent(first) + '">' +
        '<div><div class="continue-head"><span class="course-chip"><i></i>Start here</span></div>' +
        '<h2 class="continue-title">Build your study home</h2>' +
        '<p class="continue-unit">Open a course book or answer a few practice questions. Everything you touch appears here.</p></div>' +
        '<div class="continue-foot"><div class="continue-progress"><div class="progress-meta"><span>Recommended first course</span><span>Algebra 1</span></div><div class="progressbar"><i style="width:0%"></i></div></div>' +
        '<a class="btn btn-sm" href="' + courseUrl('algebra-1') + '" data-action="open-course" data-course="algebra-1">Open Algebra 1 ' + ICONS.arrow + '</a>' +
        '<a class="btn btn-sm btn-ghost" href="#/courses">Browse courses</a></div></article>';
    }

    var goalPct = Math.min(100, Math.round((stats.today.questions / stats.goal) * 100));
    var goalHTML = '<article class="card goal-card">' +
      '<p class="eyebrow">Today’s goal</p>' +
      '<div class="goal-row"><div class="ring" style="--pct:' + goalPct + '"><div class="ring-in"><b>' + stats.today.questions + '</b><span>of ' + stats.goal + '</span></div></div>' +
      '<div class="goal-copy"><b>' + (stats.today.questions >= stats.goal ? 'Goal met.' : (stats.goal - stats.today.questions) + ' questions to go') + '</b>' +
      '<span>' + (stats.today.questions >= stats.goal ? 'Anything else is a bonus.' : 'Small sets count. Five is a good start.') + '</span></div></div>' +
      '<p class="goal-note">' + (stats.today.questions >= stats.goal ? 'You showed up today — that is the whole trick.' : 'Your goal is ' + stats.goal + ' questions a day. <a class="link-arrow" href="#/settings">Change</a>') + '</p></article>';

    return '<div class="page-head"><div>' +
      '<p class="eyebrow">' + new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) + '</p>' +
      '<h1 class="page-title">' + greeting() + ', ' + esc(user.name.split(/\s+/)[0]) + '.</h1>' +
      '<p class="page-lede">' + (stats.questions === 0 ? 'Your dashboard is ready. Pick a course, or jump straight into a short practice set.' : 'Pick up a thread, or sharpen it with a few new problems.') + '</p>' +
      '</div><div class="head-actions"><a class="btn btn-ghost" href="#/courses">Course library</a><a class="btn" href="#/practice">' + ICONS.spark + 'Start practice</a></div></div>' +
      '<div class="dash-grid">' + continueHTML + goalHTML + '</div>' +
      '<div class="stat-grid">' +
        statCard('flame', 'Study streak', stats.streak + '<small> day' + (stats.streak === 1 ? '' : 's') + '</small>', stats.streak ? 'Keep it alive today.' : 'One question starts it.') +
        statCard('target', 'Questions today', stats.today.questions + '<small> / ' + stats.goal + '</small>', (stats.today.correct || 0) + ' correct today') +
        statCard('check', 'All-time accuracy', stats.questions ? stats.accuracy + '<small>%</small>' : '—', stats.questions + ' questions answered') +
        statCard('clock', 'Focus time', fmtMinutes(stats.minutes), 'Practice and course reading') +
      '</div>' +
      '<div class="split-grid">' +
        '<section class="card panel"><div class="panel-head"><div><p class="eyebrow">Momentum</p><h2 class="panel-title">This week</h2></div>' +
        '<span class="panel-meta">' + stats.week.reduce(function (n, d) { return n + d.questions; }, 0) + ' questions</span></div>' + weekChart() + '</section>' +
        practiceNext() +
      '</div>' +
      '<div class="section-head"><h2>' + (myCourses.length ? 'Your courses' : 'Good places to start') + '</h2><a href="#/courses">All courses</a></div>' +
      '<div class="course-grid">' + suggestions.map(courseCard).join('') + '</div>' +
      '<div class="card panel small-note-card"><div class="small-note-icon">' + ICONS.book + '</div><div><b>Every course book still lives here.</b> ' +
      'The lessons, flowcharts, solved examples, FRQs and practice sets are unchanged — the dashboard simply remembers where you were. ' +
      '<a class="link-arrow" href="' + siteUrl('') + '">Open the full library →</a></div></div>';
  }

  function statCard(icon, label, value, foot) {
    return '<div class="card stat-card"><p class="stat-label">' + (ICONS[icon] || '') + label + '</p>' +
      '<p class="stat-num">' + value + '</p><p class="stat-foot">' + esc(foot) + '</p></div>';
  }

  /* ---------------- courses ---------------- */
  function courseLibraryHTML() {
    var filters = ['All', 'My courses', 'Math', 'Science', 'Computer Science'];
    var list = CATALOG.courses.slice();
    if (state.filter === 'My courses') list = list.filter(function (c) { return stats.courseStats[c.id] && stats.courseStats[c.id].pinned; });
    else if (state.filter !== 'All') list = list.filter(function (c) { return c.subject === state.filter; });

    var tabs = filters.map(function (f) {
      return '<button class="tab' + (state.filter === f ? ' active' : '') + '" type="button" data-action="filter" data-filter="' + f + '">' + f + '</button>';
    }).join('');

    var cards = list.length ? list.map(courseCard).join('') : '<div class="empty" style="grid-column:1/-1"><h3>No courses in this view yet.</h3><p>Open a course book or start practice, and it will join your dashboard.</p><a class="btn btn-sm" href="#/courses" data-action="filter" data-filter="All">Browse all courses</a></div>';

    return pageHead('Course library', 'Fifteen course books, one place to keep track. Open any book; progress follows you.', '<a class="btn" href="#/practice">' + ICONS.spark + 'Practice</a>') +
      '<div class="tabs">' + tabs + '</div>' +
      '<div class="course-grid">' + cards + '</div>';
  }

  function managedCourseCard(course, archived) {
    return '<div class="managed-course">' + courseCard(course) +
      '<button class="btn btn-ghost btn-sm course-manage-action" type="button" data-action="archive-course" data-course="' + course.id + '" data-archived="' + (archived ? '1' : '0') + '">' +
      (archived ? 'Restore to in progress' : 'Archive') + '</button></div>';
  }

  function myCoursesHTML() {
    var active = CATALOG.courses.filter(function (course) {
      var entry = stats.courseStats[course.id];
      return entry && entry.pinned && !entry.archived;
    });
    var archived = CATALOG.courses.filter(function (course) {
      var entry = stats.courseStats[course.id];
      return entry && entry.archived;
    });
    var activeCards = active.length
      ? active.map(function (course) { return managedCourseCard(course, false); }).join('')
      : '<div class="empty" style="grid-column:1/-1"><h3>No courses in progress.</h3><p>Add a course from the library to keep it here.</p><a class="btn btn-sm" href="/courses">Browse courses</a></div>';
    var archivedCards = archived.length
      ? archived.map(function (course) { return managedCourseCard(course, true); }).join('')
      : '<div class="empty" style="grid-column:1/-1"><h3>No archived courses.</h3><p>Courses you archive will be kept here, along with their progress.</p></div>';
    return pageHead('My Courses', 'Keep track of courses you are studying and revisit archived ones at any time.', '<a class="btn btn-ghost" href="/courses">Browse courses</a>') +
      '<div class="section-head"><h2>In progress</h2><span class="panel-meta">' + active.length + ' courses</span></div>' +
      '<div class="course-grid managed-course-grid">' + activeCards + '</div>' +
      '<div class="section-head" style="margin-top:30px"><h2>Archived</h2><span class="panel-meta">' + archived.length + ' courses</span></div>' +
      '<div class="course-grid managed-course-grid">' + archivedCards + '</div>';
  }

  function pageHead(title, lede, actions) {
    return '<div class="page-head"><div><p class="eyebrow">Z-Math</p><h1 class="page-title">' + title + '</h1>' +
      (lede ? '<p class="page-lede">' + lede + '</p>' : '') + '</div>' +
      (actions ? '<div class="head-actions">' + actions + '</div>' : '') + '</div>';
  }

  function courseDetailHTML(id) {
    var course = CATALOG.get(id);
    if (!course) {
      return '<div class="empty"><h3>Course not found</h3><p>That course is not in the library.</p><a class="btn btn-sm" href="#/courses">Back to courses</a></div>';
    }
    var entry = stats.courseStats[id] || { units: {} };
    var p = progressFor(course);
    var pinned = !!entry.pinned;
    var units = course.units.map(function (unit, index) {
      var u = (entry.units && entry.units[unit.id]) || {};
      var stateClass = u.done ? ' done' : (u.seen || u.practiced) ? ' seen' : '';
      var canPractice = QUESTIONS.forCourse(id).some(function (g) { return g.unit === unit.id; });
      var idx = /^(review|frq|practice|exams)$/.test(unit.id) ? '•' : String(index + 1).padStart(2, '0');
      var meta = u.done ? 'Marked done' : u.practiced ? ((u.correct || 0) + ' / ' + (u.attempts || 0) + ' correct in practice') : u.seen ? 'Opened' : 'Not opened yet';
      return '<div class="unit-row">' +
        '<span class="unit-index">' + idx + '</span>' +
        '<span class="unit-dot' + stateClass + '" aria-hidden="true"></span>' +
        '<span class="unit-name">' + esc(unit.name) + '<small>' + esc(meta) + '</small></span>' +
        '<div class="unit-actions">' +
          (canPractice ? '<a class="practice-link" href="#/practice/' + id + '/' + unit.id + '">Practice</a>' : '') +
          '<a href="' + courseUrl(id, unit.id) + '" data-action="open-course" data-course="' + id + '" data-unit="' + unit.id + '">Open</a>' +
          '<button class="done-toggle' + (u.done ? ' on' : '') + '" type="button" data-action="mark-unit" data-course="' + id + '" data-unit="' + unit.id + '" data-done="' + (u.done ? '0' : '1') + '">' + (u.done ? 'Done ✓' : 'Mark done') + '</button>' +
        '</div></div>';
    }).join('');

    return '<div style="margin-bottom:14px"><a class="link-arrow" href="#/courses">← All courses</a></div>' +
      '<section class="card course-hero" style="' + courseAccent(course) + '">' +
        '<div class="course-hero-top"><span class="course-chip"><i></i>' + esc(course.subject) + ' · ' + esc(course.level) + '</span></div>' +
        '<h1>' + esc(course.title) + '</h1><p>' + esc(course.blurb) + '</p>' +
        '<div class="hero-stats">' +
          '<div class="hero-stat"><b>' + p.pct + '%</b><span>Course map</span></div>' +
          '<div class="hero-stat"><b>' + p.seen + ' / ' + p.total + '</b><span>Units opened</span></div>' +
          '<div class="hero-stat"><b>' + (p.attempts ? p.accuracy + '%' : '—') + '</b><span>Practice accuracy</span></div>' +
          '<div class="hero-stat"><b>' + fmtMinutes(entry.minutes || 0) + '</b><span>Study time</span></div>' +
        '</div>' +
        '<div class="hero-actions">' +
          '<a class="btn" href="' + courseUrl(id) + '" data-action="open-course" data-course="' + id + '">Open the book ' + ICONS.arrow + '</a>' +
          (QUESTIONS.forCourse(id).length ? '<a class="btn btn-ghost" href="#/practice/' + id + '">' + ICONS.spark + 'Practice this course</a>' : '') +
          '<button class="btn btn-ghost" type="button" data-action="pin" data-course="' + id + '">' + ICONS.pin + (pinned ? 'Remove from dashboard' : 'Add to my courses') + '</button>' +
        '</div>' +
      '</section>' +
      '<div class="section-head"><h2>Units</h2><span class="panel-meta">' + p.done + ' marked done</span></div>' +
      '<div class="unit-list">' + units + '</div>' +
      '<p class="note">Opening a unit records it here. “Mark done” is yours to use after you have worked through the lesson and practice.</p>';
  }

  /* ---------------- practice ---------------- */
  function practiceCourses() {
    return CATALOG.courses.filter(function (course) { return QUESTIONS.forCourse(course.id).length > 0; });
  }

  function unitsWithPractice(courseId) {
    var gens = QUESTIONS.forCourse(courseId);
    var ids = [];
    gens.forEach(function (g) { if (ids.indexOf(g.unit) === -1) ids.push(g.unit); });
    return ids.map(function (id) {
      return { id: id, name: CATALOG.unitLabel(CATALOG.get(courseId), id), count: gens.filter(function (g) { return g.unit === id; }).length };
    });
  }

  function practiceSetupHTML(route) {
    var courses = practiceCourses();
    var routeKey = (route.param || '') + '/' + (route.sub || '');
    if (routeKey !== state.lastPracticeRoute) {
      state.lastPracticeRoute = routeKey;
      if (route.param && CATALOG.get(route.param) && QUESTIONS.forCourse(route.param).length) state.practice.course = route.param;
      if (route.sub) state.practice.unit = route.sub;
    }
    if (!QUESTIONS.forCourse(state.practice.course).length) state.practice.course = courses[0].id;

    var course = CATALOG.get(state.practice.course);
    var units = unitsWithPractice(course.id);
    var selectedUnit = units.some(function (u) { return u.id === state.practice.unit; }) ? state.practice.unit : 'all';

    var courseOptions = courses.map(function (c) {
      return '<option value="' + c.id + '"' + (c.id === course.id ? ' selected' : '') + '>' + esc(c.short) + '</option>';
    }).join('');
    var unitOptions = '<option value="all"' + (selectedUnit === 'all' ? ' selected' : '') + '>All units</option>' +
      units.map(function (u) {
        return '<option value="' + u.id + '"' + (selectedUnit === u.id ? ' selected' : '') + '>' + esc(u.name) + '</option>';
      }).join('');

    var chips = units.map(function (u) {
      return '<button class="topic-chip" type="button" data-action="start" data-course="' + course.id + '" data-unit="' + u.id + '" data-length="5" title="Start five questions from this unit"><i></i>' + esc(u.name) + '</button>';
    }).join('');

    var recent = stats.progress.sessions.slice(0, 4).map(function (s) {
      return '<div class="recent-row"><div><b>' + esc(s.label) + '</b><span>' + fmtDate(s.at) + ' · ' + fmtTime(s.seconds) + '</span></div>' +
        '<span class="recent-score ' + (s.total && s.correct / s.total >= 0.7 ? 'ok' : '') + '">' + s.correct + '/' + s.total + '</span></div>';
    }).join('') || '<p class="note" style="margin-top:0">Your finished sessions will show up here.</p>';

    var lengths = [5, 10, 15].map(function (n) {
      return '<button class="seg-btn' + (state.practice.length === n ? ' on' : '') + '" type="button" data-action="length" data-length="' + n + '">' + n + '</button>';
    }).join('');

    return pageHead('Practice', 'Fresh problems every time, with a worked solution after each answer. Nothing to install, nothing to grade by hand.', '') +
      '<div class="practice-layout">' +
        '<section class="card setup-card">' +
          '<h2>Build a session</h2><p class="hint">Choose a course and a unit, or use a quick start.</p>' +
          '<label class="field"><span>Course</span><select class="select" id="practiceCourse">' + courseOptions + '</select></label>' +
          '<label class="field"><span>Unit</span><select class="select" id="practiceUnit">' + unitOptions + '</select></label>' +
          '<div class="field"><span>Number of questions</span><div class="seg">' + lengths + '</div></div>' +
          '<button class="btn" type="button" data-action="start" data-course="' + course.id + '" data-unit="' + selectedUnit + '" data-length="' + state.practice.length + '">' + ICONS.spark + 'Start ' + state.practice.length + ' questions</button>' +
          '<p class="answer-hint">Mixed review draws from every subject.</p>' +
          '<div class="topics-box"><p class="eyebrow" style="margin-top:20px">Or start with one unit</p>' + chips + '</div>' +
        '</section>' +
        '<aside>' +
          '<section class="card quick-start" style="margin-bottom:16px">' +
            '<p class="eyebrow" style="margin:0">Quick start</p>' +
            '<button class="quick-card" type="button" data-action="start" data-course="mixed" data-length="10" style="text-align:left;width:100%">' +
              '<span class="quick-icon">' + ICONS.spark + '</span><span><b>Mixed review</b><span>Ten questions across your courses</span></span><span class="arrow">' + ICONS.arrow + '</span></button>' +
            '<button class="quick-card" type="button" data-action="start" data-course="' + course.id + '" data-length="5" style="text-align:left;width:100%">' +
              '<span class="quick-icon">' + ICONS.target + '</span><span><b>Five-minute warm-up</b><span>Five from ' + esc(course.short) + '</span></span><span class="arrow">' + ICONS.arrow + '</span></button>' +
          '</section>' +
          '<section class="card panel"><p class="eyebrow">Recent sessions</p>' + recent + '</section>' +
        '</aside>' +
      '</div>';
  }

  function buildItems(pool, length) {
    var items = [];
    var seen = {};
    var guard = 0;
    while (items.length < length && guard < length * 50) {
      guard++;
      var entry = pool[Math.floor(Math.random() * pool.length)];
      if (!entry) break;
      var question;
      try { question = entry.gen.make(); } catch (e) { continue; }
      if (!question || !question.prompt) continue;
      var key = entry.courseId + '|' + entry.gen.id + '|' + question.prompt;
      if (seen[key]) continue;
      seen[key] = true;
      items.push({ courseId: entry.courseId, gen: entry.gen, q: question });
    }
    return items;
  }

  function poolFor(scope) {
    if (scope.courseId === 'mixed') return QUESTIONS.mixed();
    var entries = QUESTIONS.forCourse(scope.courseId).map(function (gen) {
      return { courseId: scope.courseId, gen: gen };
    });
    if (scope.topicId) entries = entries.filter(function (e) { return e.gen.id === scope.topicId; });
    else if (scope.unitId && scope.unitId !== 'all') entries = entries.filter(function (e) { return e.gen.unit === scope.unitId; });
    return entries;
  }

  function startSession(scope) {
    if (!scope || !scope.courseId) return;
    var pool = poolFor(scope);
    if (!pool.length) { toast('No practice questions for that choice yet.'); return; }
    var items = buildItems(pool, Math.max(1, Math.min(30, scope.length || 10)));
    if (!items.length) { toast('Could not build a question set. Try again.'); return; }
    var course = scope.courseId === 'mixed' ? null : CATALOG.get(scope.courseId);
    var topicLabel = scope.topicId ? (QUESTIONS.forCourse(scope.courseId).find(function (g) { return g.id === scope.topicId; }) || {}).topic : '';
    state.session = {
      scope: scope,
      items: items,
      index: 0,
      answers: [],
      answered: false,
      given: null,
      correct: null,
      startedAt: Date.now(),
      label: scope.courseId === 'mixed' ? 'Mixed review' : (topicLabel ? course.short + ' · ' + topicLabel : course.short),
      done: false,
    };
    if (parseHash().view !== 'practice') go('#/practice');
    else render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function recordCurrent(given) {
    var session = state.session;
    if (!session || session.answered) return false;
    var item = session.items[session.index];
    var correct = QUESTIONS.grade(item.q, given);
    session.answered = true;
    session.given = given;
    session.correct = correct;
    session.answers[session.index] = { correct: correct, given: given };
    STORE.recordAnswer({ courseId: item.courseId, unitId: item.gen.unit, correct: correct });
    stats = STORE.stats();
    render();
    return true;
  }

  function nextQuestion() {
    var session = state.session;
    if (!session || !session.answered) return;
    if (session.index + 1 >= session.items.length) {
      finishSession();
      return;
    }
    session.index++;
    session.answered = false;
    session.given = null;
    session.correct = null;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function finishSession() {
    var session = state.session;
    var correct = session.answers.filter(function (a) { return a && a.correct; }).length;
    var seconds = Math.round((Date.now() - session.startedAt) / 1000);
    session.elapsed = seconds;
    session.correctCount = correct;
    session.done = true;
    STORE.recordSession({
      courseId: session.scope.courseId === 'mixed' ? null : session.scope.courseId,
      label: session.label,
      total: session.items.length,
      correct: correct,
      seconds: seconds,
    });
    stats = STORE.stats();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function sessionHTML() {
    var session = state.session;
    if (session.done) return summaryHTML();
    var item = session.items[session.index];
    var course = CATALOG.get(item.courseId);
    var unit = CATALOG.unitLabel(course, item.gen.unit);
    var q = item.q;
    var pct = Math.round((session.index / session.items.length) * 100);

    var body = '';
    if (q.type === 'mc') {
      body = '<div class="choices">' + q.choices.map(function (choice, i) {
        var cls = 'choice';
        if (session.answered) {
          if (choice === q.answer) cls += ' correct';
          else if (choice === session.given) cls += ' wrong';
          else cls += ' dim';
        }
        return '<button class="' + cls + '" type="button" data-action="choice" data-choice="' + esc(choice) + '"' + (session.answered ? ' disabled' : '') + '>' +
          '<span class="letter">' + 'ABCD'[i] + '</span><span>' + choice + '</span></button>';
      }).join('') + '</div>';
    } else {
      var cls = session.answered ? (session.correct ? 'input correct-input' : 'input wrong-input') : 'input';
      body = '<div class="numeric-row"><input class="' + cls + '" id="answerInput" type="text" inputmode="text" autocomplete="off" placeholder="Type your answer" value="' + esc(session.given || '') + '"' + (session.answered ? ' disabled' : '') + ' aria-label="Your answer">' +
        (session.answered ? '' : '<button class="btn" type="button" data-action="check">Check answer</button>') + '</div>' +
        '<p class="answer-hint">Numbers, fractions (5/6) and decimals are accepted.' + (q.tol ? ' Round to ' + q.tol + ' if needed.' : '') + '</p>';
    }

    var feedback = '';
    if (session.answered) {
      feedback = '<div class="feedback ' + (session.correct ? 'ok' : 'bad') + '">' +
        '<p class="feedback-head">' + (session.correct ? '✓ Correct' : '✕ Not quite — the answer is ' + esc(q.answer)) + '</p>' +
        '<p class="explain">' + q.explain + '</p></div>';
    }

    return '<div class="session-wrap">' +
      '<div class="session-head"><a class="exit" href="#/practice" data-action="exit">← Leave session</a>' +
      '<span class="session-count">Question ' + (session.index + 1) + ' of ' + session.items.length + '</span></div>' +
      '<div class="session-progress"><i style="width:' + Math.max(4, pct) + '%"></i></div>' +
      '<section class="card q-card" style="' + courseAccent(course) + '">' +
        '<div class="q-label"><i class="dot"></i><span>' + esc(course.short) + '</span><span class="sep">·</span><span>' + esc(unit) + '</span><span class="sep">·</span><span class="topic">' + esc(item.gen.topic) + '</span></div>' +
        '<p class="q-prompt">' + q.prompt + '</p>' + body + feedback +
        (session.answered ? '<div class="session-actions"><button class="btn" type="button" data-action="next">' + (session.index + 1 >= session.items.length ? 'See results' : 'Next question') + ' ' + ICONS.arrow + '</button></div>' : '') +
      '</section></div>';
  }

  function summaryHTML() {
    var session = state.session;
    var total = session.items.length;
    var correct = session.correctCount || 0;
    var pct = Math.round((correct / Math.max(1, total)) * 100);
    var ring = pct >= 80 ? '#1d6b45' : pct >= 50 ? '#9a6a12' : '#9d2f2f';
    var missed = session.items.map(function (item, i) {
      var a = session.answers[i];
      if (!a || a.correct) return null;
      return { item: item, given: a.given };
    }).filter(Boolean);
    var missedHTML = missed.length ? '<div class="missed-list"><h3>Worth another look</h3><ul>' +
      missed.slice(0, 6).map(function (m) {
        return '<li><b>' + esc(m.item.gen.topic) + '</b> — ' + esc(stripTags(m.item.q.prompt)).slice(0, 110) +
          (stripTags(m.item.q.prompt).length > 110 ? '…' : '') + ' <span class="ans">(answer: ' + esc(m.item.q.answer) + ')</span></li>';
      }).join('') + '</ul></div>' : '';
    var scope = session.scope;
    return '<div class="session-wrap"><section class="card summary">' +
      '<div class="score-ring" style="--pct:' + pct + ';--ring:' + ring + '"><div><b>' + pct + '%</b><span>' + correct + ' / ' + total + '</span></div></div>' +
      '<h2>' + (pct >= 80 ? 'Sharp work.' : pct >= 50 ? 'Solid, with room to grow.' : 'A start is still a start.') + '</h2>' +
      '<p>' + esc(session.label) + ' · ' + fmtTime(session.elapsed) + '</p>' +
      '<div class="summary-stats"><div><b>' + correct + '</b><span>Correct</span></div><div><b>' + (total - correct) + '</b><span>Missed</span></div><div><b>' + fmtTime(session.elapsed) + '</b><span>Time</span></div></div>' +
      '<div class="head-actions" style="justify-content:center">' +
        '<button class="btn" type="button" data-action="retry" data-course="' + scope.courseId + '" data-unit="' + (scope.unitId || 'all') + '" data-topic="' + (scope.topicId || '') + '" data-length="' + total + '">New set</button>' +
        (missed.length ? '<button class="btn btn-ghost" type="button" data-action="retry-missed">Retry the ' + missed.length + ' I missed</button>' : '') +
        '<a class="btn btn-ghost" href="#/practice" data-action="exit">Back to practice</a>' +
      '</div>' + missedHTML + '</section></div>';
  }

  function practiceHTML(route) {
    return state.session ? sessionHTML() : practiceSetupHTML(route);
  }

  /* ---------------- progress ---------------- */
  function progressHTML() {
    var touched = CATALOG.courses.filter(function (c) { return stats.courseStats[c.id] && (stats.courseStats[c.id].pinned || stats.courseStats[c.id].attempts); })
      .sort(function (a, b) { return (stats.courseStats[b.id].lastAt || '').localeCompare(stats.courseStats[a.id].lastAt || ''); });

    var mastery = touched.length ? touched.map(function (course) {
      var entry = stats.courseStats[course.id];
      var p = progressFor(course);
      return '<div class="mastery-row">' +
        '<a class="mastery-name" href="#/courses/' + course.id + '"><i style="background:' + course.color + '"></i><b>' + esc(course.short) + '</b></a>' +
        '<div class="mastery-bar"><div class="progressbar" style="--accent:' + course.color + '"><i style="width:' + p.pct + '%"></i></div></div>' +
        '<span class="mastery-meta">' + p.pct + '% map</span>' +
        '<span class="mastery-meta hide-sm">' + (p.attempts ? p.accuracy + '% correct' : 'no practice') + '</span>' +
        '</div>';
    }).join('') : '<div class="empty"><h3>No progress recorded yet.</h3><p>Answer a question or open a course unit, and this page starts filling in.</p><a class="btn btn-sm" href="#/practice">Try five questions</a></div>';

    var heat = activityHTML();

    var sessions = stats.progress.sessions.slice(0, 8);
    var rows = sessions.length ? sessions.map(function (s) {
      var pct = s.total ? Math.round((s.correct / s.total) * 100) : 0;
      return '<tr><td>' + fmtDate(s.at) + '</td><td>' + esc(s.label) + '</td><td class="num">' + s.correct + ' / ' + s.total + '</td>' +
        '<td class="num ' + (pct >= 70 ? 'ok' : 'bad') + '">' + pct + '%</td><td class="num">' + fmtTime(s.seconds) + '</td></tr>';
    }).join('') : '<tr><td colspan="5" style="color:var(--muted);font-style:italic">No finished sessions yet.</td></tr>';

    return pageHead('Progress', 'The honest version: questions answered, units opened, days you showed up. No grades, just evidence.', '') +
      '<div class="stat-grid">' +
        statCard('check', 'Questions answered', String(stats.questions), stats.correct + ' correct · ' + stats.accuracy + '% accuracy') +
        statCard('flame', 'Current streak', stats.streak + '<small> day' + (stats.streak === 1 ? '' : 's') + '</small>', 'Longest is not tracked — yet.') +
        statCard('clock', 'Focus time', fmtMinutes(stats.minutes), 'Course reading and practice') +
        statCard('target', 'Today', stats.today.questions + '<small> / ' + stats.goal + '</small>', fmtMinutes(stats.today.minutes || 0) + ' today') +
      '</div>' +
      '<div class="section-head"><h2>Mastery by course</h2><a href="#/courses">Open library</a></div>' +
      '<section class="card panel" style="margin-bottom:28px">' + mastery + '</section>' +
      heat +
      '<div class="section-head" style="margin-top:28px"><h2>Recent sessions</h2><span class="panel-meta">Synced from Neon</span></div>' +
      '<section class="card panel" style="overflow-x:auto"><table class="sessions-table"><thead><tr><th>Date</th><th>Session</th><th class="num">Score</th><th class="num">Percent</th><th class="num">Time</th></tr></thead><tbody>' + rows + '</tbody></table></section>';
  }

  var HEAT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var HEAT_WEEKDAYS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];
  var HEAT_STEP = 15; // 12px cell + 3px gap; keep in sync with app.css

  function yearRange() {
    var end = new Date();
    end.setHours(12, 0, 0, 0);
    var start = new Date(end);
    start.setDate(start.getDate() - 364);
    return { start: start, end: end };
  }

  function activityByDay() {
    var byDay = {};
    var remote = state.activity && state.activity.days;
    if (Array.isArray(remote)) {
      remote.forEach(function (day) {
        if (day && day.date) byDay[day.date] = day;
      });
    }
    var local = (stats.progress && stats.progress.days) || {};
    Object.keys(local).forEach(function (key) {
      var here = local[key] || {};
      var there = byDay[key] || {};
      byDay[key] = {
        date: key,
        questions: Math.max(Number(there.questions) || 0, Number(here.questions) || 0),
        correct: Math.max(Number(there.correct) || 0, Number(here.correct) || 0),
        minutes: Math.max(Number(there.minutes) || 0, Number(here.minutes) || 0),
        sessions: Math.max(Number(there.sessions) || 0, Number(here.sessions) || 0),
      };
    });
    return byDay;
  }

  function loadActivity() {
    if (state.activityStatus !== 'idle' || !STORE.isSignedIn()) return;
    var range = yearRange();
    state.activityStatus = 'loading';
    STORE.activity(STORE.dateKey(range.start), STORE.dateKey(range.end)).then(function (data) {
      state.activity = data;
      state.activityStatus = data ? 'ready' : 'error';
      if (data && parseHash().view === 'progress') render();
    }).catch(function () {
      state.activityStatus = 'error';
    });
  }

  function activityHTML() {
    var range = yearRange();
    var start = range.start;
    var end = range.end;
    var byDay = activityByDay();
    var todayKey = STORE.dateKey(new Date());

    var gridStart = new Date(start);
    gridStart.setDate(gridStart.getDate() - gridStart.getDay());
    var gridEnd = new Date(end);
    gridEnd.setDate(gridEnd.getDate() + (6 - gridEnd.getDay()));
    var weeks = Math.round(Math.round((gridEnd - gridStart) / 86400000) / 7);

    var cells = '';
    var total = 0;
    var activeDays = 0;
    for (var i = 0; i < weeks * 7; i++) {
      var day = new Date(gridStart);
      day.setDate(gridStart.getDate() + i);
      if (day < start || day > end) {
        cells += '<span class="heat-cell heat-empty" aria-hidden="true"></span>';
        continue;
      }
      var key = STORE.dateKey(day);
      var count = Number(byDay[key] && byDay[key].questions) || 0;
      total += count;
      if (count) activeDays++;
      var level = count === 0 ? '' : count <= 3 ? ' l1' : count <= 7 ? ' l2' : count <= 14 ? ' l3' : ' l4';
      var label = count + (count === 1 ? ' question' : ' questions') + ' on ' +
        day.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
      cells += '<span class="heat-cell' + level + (key === todayKey ? ' today' : '') + '" title="' + esc(label) + '"></span>';
    }

    var months = '';
    var lastMonth = -1;
    for (var w = 0; w < weeks; w++) {
      var weekStart = new Date(gridStart);
      weekStart.setDate(gridStart.getDate() + w * 7);
      var monthDate = weekStart < start ? start : weekStart;
      if (monthDate > end) break;
      if (monthDate.getMonth() !== lastMonth) {
        months += '<span class="heat-month" style="left:' + (w * HEAT_STEP) + 'px">' + HEAT_MONTHS[monthDate.getMonth()] + '</span>';
        lastMonth = monthDate.getMonth();
      }
    }

    var rangeLabel = start.toLocaleDateString(undefined, { month: 'short', year: 'numeric' }) + ' – ' +
      end.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
    var summary = total.toLocaleString() + ' question' + (total === 1 ? '' : 's') + ' answered over the last year, ' +
      activeDays + ' active day' + (activeDays === 1 ? '' : 's') + '.';

    return '<section class="card heat-wrap"><div class="panel-head"><div><p class="eyebrow">Activity</p><h2 class="panel-title">The last year</h2></div>' +
      '<span class="panel-meta">' + total.toLocaleString() + ' questions · ' + activeDays + ' active days</span></div>' +
      '<div class="heat-scroll"><div class="heat-body"><div class="heat-days" aria-hidden="true">' +
        HEAT_WEEKDAYS.map(function (name) { return '<span class="heat-day-label">' + name + '</span>'; }).join('') +
      '</div><div class="heat-canvas"><div class="heat-months" aria-hidden="true">' + months + '</div>' +
      '<div class="heatmap" role="img" aria-label="' + esc(summary) + '">' + cells + '</div></div></div></div>' +
      '<div class="heat-foot"><p class="heat-note">' + esc(rangeLabel) + ' · synced from your Neon account</p>' +
      '<div class="heat-legend"><span>Less</span><span class="heat-cell"></span><span class="heat-cell l1"></span><span class="heat-cell l2"></span><span class="heat-cell l3"></span><span class="heat-cell l4"></span><span>More</span></div></div>' +
      (total ? '' : '<p class="heat-empty-note">No questions in this window yet. Answer one today and the first square fills in.</p>') +
      '</section>';
  }

  /* ---------------- settings ---------------- */
  function settingsHTML() {
    var goals = [10, 20, 30, 50].map(function (n) {
      return '<button class="seg-btn' + (stats.goal === n ? ' on' : '') + '" type="button" data-action="goal" data-goal="' + n + '">' + n + ' / day</button>';
    }).join('');
    return pageHead('Settings', 'Adjust your learning goals and manage your saved data.', '') +
      '<div class="settings-grid">' +
        '<div>' +
          '<section class="card settings-card">' +
            '<h2>Daily goal</h2><p class="hint">Questions, not minutes. Pick something you will actually do on a bad day.</p>' +
            '<div class="goal-options">' + goals + '</div>' +
            '<p class="note">Current goal: ' + stats.goal + ' questions a day. You have answered ' + stats.today.questions + ' today.</p>' +
          '</section>' +
          '<section class="card settings-card">' +
            '<h2>Integrations</h2><p class="hint">Manage connected accounts and sign-in options.</p>' +
            '<button class="google-signin-btn" type="button">' +
              '<svg class="google-signin-icon" viewBox="0 0 18 18" aria-hidden="true">' +
                '<path fill="#4285F4" d="M17.64 9.205c0-.638-.057-1.252-.164-1.841H9v3.482h4.844a4.14 4.14 0 0 1-1.797 2.716v2.259h2.908c1.702-1.567 2.685-3.875 2.685-6.616z"/>' +
                '<path fill="#34A853" d="M9 18c2.43 0 4.468-.806 5.955-2.179l-2.908-2.259c-.806.54-1.836.86-3.047.86-2.344 0-4.328-1.583-5.037-3.71H.956v2.332A9 9 0 0 0 9 18z"/>' +
                '<path fill="#FBBC05" d="M3.963 10.712A5.41 5.41 0 0 1 3.672 9c0-.594.102-1.17.291-1.712V4.956H.956A9 9 0 0 0 0 9c0 1.452.348 2.827.956 4.044l3.007-2.332z"/>' +
                '<path fill="#EA4335" d="M9 3.578c1.321 0 2.507.454 3.44 1.345l2.582-2.582C13.464.891 11.426 0 9 0A9 9 0 0 0 .956 4.956l3.007 2.332C4.672 5.161 6.656 3.578 9 3.578z"/>' +
              '</svg>' +
              '<span>Continue with Google</span>' +
            '</button>' +
          '</section>' +
        '</div>' +
        '<div>' +
          '<section class="card settings-card">' +
            '<h2>Your data</h2><p class="hint">Progress and settings are stored in Neon for this account.</p>' +
            '<div class="setting-row"><div><b>Reset progress</b><span>Clears every course, answer and session. Keeps the account.</span></div><button class="btn btn-danger btn-sm" type="button" data-action="reset">Reset</button></div>' +
            '<div class="setting-row"><div><b>Sign out</b><span>Your progress stays saved to your account.</span></div><button class="btn btn-ghost btn-sm" type="button" data-action="signout">' + ICONS.logout + 'Sign out</button></div>' +
            '<div class="setting-row"><div><b>Delete account</b><span>Removes the account and all of its saved progress.</span></div><button class="btn btn-danger btn-sm" type="button" data-action="delete">Delete</button></div>' +
          '</section>' +
          '<section class="card settings-card">' +
            '<h2>About this build</h2>' +
            '<p class="note" style="margin-top:6px">Z-Math keeps accounts and progress in Neon. Course content stays static; the dashboard syncs learning state to your account.</p>' +
            '<p class="note">Use the same sign-in on any device to pick up where you left off.</p>' +
          '</section>' +
        '</div>' +
      '</div>';
  }

  function accountHTML() {
    var created = user.createdAt ? new Date(user.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }) : '—';
    var avatar = user.avatarUrl
      ? '<img src="' + esc(user.avatarUrl) + '" alt="">'
      : esc(user.initials);
    return pageHead('Account', 'Your profile and account details.', '') +
      '<section class="card settings-card account-card">' +
        '<div class="account-profile-head">' +
          '<button class="profile-avatar-upload" type="button" data-action="upload-avatar" title="Upload profile picture" aria-label="Upload profile picture">' +
            '<span class="avatar account-avatar">' + avatar + '</span><span class="avatar-upload-label">Upload?</span>' +
          '</button>' +
          '<div><h2>' + esc(user.name) + '</h2><p>' + esc(user.email) + '</p></div>' +
        '</div>' +
        '<input class="visually-hidden" id="profilePicture" type="file" accept="image/*" aria-label="Choose a profile picture" tabindex="-1">' +
        '<form id="profileForm">' +
          '<label class="field"><span>Display name</span><input class="input" id="profileName" name="name" type="text" value="' + esc(user.name) + '" autocomplete="name" required></label>' +
          '<label class="field"><span>Email</span><input class="input" type="email" value="' + esc(user.email) + '" disabled></label>' +
          '<button class="btn" type="submit">Save name</button>' +
        '</form>' +
        '<p class="note">Member since ' + created + '.</p>' +
      '</section>';
  }

  /* ---------------- render ---------------- */
  function render() {
    stats = STORE.stats();
    user = STORE.currentUser() || user;
    var route = parseHash();
    if (state.session && state.session.done && route.view !== 'practice') state.session = null;
    if (route.view === 'courses' && route.param && !CATALOG.get(route.param)) route.view = 'courses';
    renderSidebar(route);
    renderTop(route);
    var html;
    switch (route.view) {
      case 'courses': html = route.param ? courseDetailHTML(route.param) : courseLibraryHTML(); break;
      case 'my-courses': html = myCoursesHTML(); break;
      case 'practice': html = practiceHTML(route); break;
      case 'progress': html = progressHTML(); break;
      case 'settings': html = settingsHTML(); break;
      case 'account': html = accountHTML(); break;
      default: html = overviewHTML();
    }
    view.innerHTML = html;
    document.title = (route.view === 'overview' ? 'Dashboard' : titleEl.textContent) + ' · Z-Math';
    bindView(route);
  }

  function bindView(route) {
    if (route.view === 'progress') loadActivity();
    if (route.view === 'practice' && !state.session) {
      var courseSelect = document.getElementById('practiceCourse');
      var unitSelect = document.getElementById('practiceUnit');
      if (courseSelect) {
        courseSelect.addEventListener('change', function () {
          state.practice.course = this.value;
          state.practice.unit = 'all';
          render();
        });
      }
      if (unitSelect) {
        unitSelect.addEventListener('change', function () {
          state.practice.unit = this.value;
        });
      }
    }
    if (route.view === 'practice' && state.session && !state.session.done) {
      var input = document.getElementById('answerInput');
      if (input && !state.session.answered) {
        input.focus();
        input.addEventListener('keydown', function (event) {
          if (event.key === 'Enter') {
            event.preventDefault();
            recordCurrent(input.value);
          }
        });
      }
    }
  }

  /* ---------------- events ---------------- */
  view.addEventListener('click', async function (event) {
    var target = event.target.closest('[data-action]');
    if (!target) return;
    var action = target.getAttribute('data-action');

    if (action === 'open-course') {
      var courseId = target.getAttribute('data-course');
      var unitId = target.getAttribute('data-unit');
      if (courseId) STORE.touchCourse(courseId, unitId || null);
      return;
    }

    if (action === 'upload-avatar') {
      var fileInput = document.getElementById('profilePicture');
      if (fileInput) fileInput.click();
      return;
    }

    if (action === 'filter') {
      event.preventDefault();
      state.filter = target.getAttribute('data-filter');
      render();
      return;
    }

    if (action === 'length') {
      state.practice.length = Number(target.getAttribute('data-length')) || 10;
      render();
      return;
    }

    if (action === 'start') {
      event.preventDefault();
      startSession({
        courseId: target.getAttribute('data-course'),
        unitId: target.getAttribute('data-unit') || 'all',
        topicId: target.getAttribute('data-topic') || '',
        length: Number(target.getAttribute('data-length')) || 10,
      });
      return;
    }

    if (action === 'choice') {
      recordCurrent(target.getAttribute('data-choice'));
      return;
    }

    if (action === 'check') {
      event.preventDefault();
      var input = document.getElementById('answerInput');
      var value = input ? input.value : '';
      if (!String(value).trim()) { toast('Type an answer first.'); if (input) input.focus(); return; }
      recordCurrent(value);
      return;
    }

    if (action === 'next') {
      nextQuestion();
      return;
    }

    if (action === 'exit') {
      event.preventDefault();
      state.session = null;
      go('#/practice');
      return;
    }

    if (action === 'retry') {
      startSession({
        courseId: target.getAttribute('data-course'),
        unitId: target.getAttribute('data-unit') || 'all',
        topicId: target.getAttribute('data-topic') || '',
        length: Number(target.getAttribute('data-length')) || 10,
      });
      return;
    }

    if (action === 'retry-missed') {
      var session = state.session;
      if (!session) return;
      var missed = session.items.filter(function (item, i) {
        return !session.answers[i] || !session.answers[i].correct;
      });
      if (!missed.length) { toast('Nothing missed — try a new set.'); return; }
      var items = missed.map(function (item) {
        var q;
        try { q = item.gen.make(); } catch (e) { q = null; }
        return q ? { courseId: item.courseId, gen: item.gen, q: q } : null;
      }).filter(Boolean);
      state.session = {
        scope: session.scope,
        items: items,
        index: 0,
        answers: [],
        answered: false,
        given: null,
        correct: null,
        startedAt: Date.now(),
        label: session.label + ' · retry',
        done: false,
      };
      render();
      return;
    }

    if (action === 'mark-unit') {
      STORE.markUnitDone(target.getAttribute('data-course'), target.getAttribute('data-unit'), target.getAttribute('data-done') === '1');
      stats = STORE.stats();
      render();
      return;
    }

    if (action === 'pin') {
      var id = target.getAttribute('data-course');
      var entry = stats.courseStats[id];
      STORE.pinCourse(id, !(entry && entry.pinned));
      stats = STORE.stats();
      render();
      toast(entry && entry.pinned ? 'Removed from your dashboard.' : 'Added to your courses.');
      return;
    }

    if (action === 'archive-course') {
      var archived = target.getAttribute('data-archived') === '1';
      STORE.archiveCourse(target.getAttribute('data-course'), !archived);
      stats = STORE.stats();
      render();
      toast(archived ? 'Course restored to in progress.' : 'Course archived.');
      return;
    }

    if (action === 'goal') {
      STORE.setDailyGoal(Number(target.getAttribute('data-goal')));
      stats = STORE.stats();
      render();
      toast('Daily goal updated.');
      return;
    }

    if (action === 'reset') {
      if (window.confirm('Reset all progress for this account? Courses, answers and sessions will be cleared. This cannot be undone.')) {
        STORE.resetProgress();
        state.activity = { days: [] };
        state.activityStatus = 'ready';
        stats = STORE.stats();
        render();
        toast('Progress reset.');
      }
      return;
    }

    if (action === 'delete') {
      if (window.confirm('Delete this account and all of its progress? This cannot be undone.')) {
        var deleted = await STORE.deleteAccount();
        if (deleted.ok) location.replace('/signup/');
        else toast(deleted.error || 'Your account could not be deleted.');
      }
      return;
    }

    if (action === 'signout') {
      await STORE.signOut();
      location.replace('/login/');
    }
  });

  view.addEventListener('submit', async function (event) {
    if (event.target.id !== 'profileForm') return;
    event.preventDefault();
    var input = document.getElementById('profileName');
    var result = await STORE.updateProfile({ name: input ? input.value : '' });
    if (!result.ok) { toast(result.error); return; }
    user = result.user;
    stats = STORE.stats();
    render();
    toast('Name updated.');
  });

  view.addEventListener('change', async function (event) {
    var input = event.target;
    if (input.id !== 'profilePicture' || !input.files || !input.files[0]) return;
    var file = input.files[0];
    input.value = '';
    var result = await STORE.uploadAvatar(file);
    if (!result.ok) {
      toast(result.error || 'Your profile picture could not be uploaded.');
      return;
    }
    user = result.user || STORE.currentUser();
    render();
    toast('Profile picture updated.');
  });

  function closeCourseMenus() {
    sidebar.querySelectorAll('.sidebar-course-row.open').forEach(function (row) {
      row.classList.remove('open', 'menu-up');
      var trigger = row.querySelector('[data-action="course-menu"]');
      if (trigger) trigger.setAttribute('aria-expanded', 'false');
    });
  }

  var menuScrollGuardUntil = 0;

  function openCourseMenu(row, trigger) {
    closeCourseMenus();
    row.classList.add('open');
    trigger.setAttribute('aria-expanded', 'true');
    var menu = row.querySelector('.course-menu');
    var scroller = sidebar.querySelector('.sidebar-scroll');
    if (!menu || !scroller) return;
    var rowRect = row.getBoundingClientRect();
    var scrollerRect = scroller.getBoundingClientRect();
    var spaceBelow = scrollerRect.bottom - rowRect.bottom;
    var spaceAbove = rowRect.top - scrollerRect.top;
    if (menu.offsetHeight > spaceBelow && spaceAbove > spaceBelow) row.classList.add('menu-up');
    menu.scrollIntoView({ block: 'nearest' });
    menuScrollGuardUntil = Date.now() + 200;
    var first = menu.querySelector('[role="menuitem"]');
    if (first) first.focus({ preventScroll: true });
  }

  sidebar.addEventListener('click', async function (event) {
    var menuTrigger = event.target.closest('[data-action="course-menu"]');
    if (menuTrigger) {
      event.preventDefault();
      var menuRow = menuTrigger.closest('.sidebar-course-row');
      if (menuRow.classList.contains('open')) closeCourseMenus();
      else openCourseMenu(menuRow, menuTrigger);
      return;
    }
    var removeCourse = event.target.closest('[data-action="remove-course"]');
    if (removeCourse) {
      event.preventDefault();
      STORE.pinCourse(removeCourse.getAttribute('data-course'), false);
      render();
      toast('Removed from My Courses.');
      return;
    }
    var archiveCourse = event.target.closest('[data-action="archive-course"]');
    if (archiveCourse) {
      event.preventDefault();
      STORE.archiveCourse(archiveCourse.getAttribute('data-course'), true);
      render();
      toast('Course archived.');
      return;
    }
    if (event.target.closest('a')) {
      sidebar.classList.remove('open');
      scrim.classList.remove('show');
    }
    if (event.target.closest('[data-action="signout"]')) {
      event.preventDefault();
      await STORE.signOut();
      location.replace('/login/');
    }
  });

  sidebar.addEventListener('scroll', function () {
    if (Date.now() < menuScrollGuardUntil) return;
    closeCourseMenus();
  }, true);

  sidebar.addEventListener('focusout', function (event) {
    var row = event.target.closest('.sidebar-course-row');
    if (!row || row.contains(event.relatedTarget)) return;
    closeCourseMenus();
  });

  sidebar.addEventListener('keydown', function (event) {
    var trigger = event.target.closest('[data-action="course-menu"]');
    var row = event.target.closest('.sidebar-course-row');
    if (!row) return;
    if (event.key === 'ArrowDown' && trigger) {
      event.preventDefault();
      openCourseMenu(row, trigger);
      return;
    }
    if (!row.classList.contains('open')) return;
    if (event.key === 'Escape') {
      closeCourseMenus();
      trigger = row.querySelector('[data-action="course-menu"]');
      if (trigger) trigger.focus();
      return;
    }
    var items = Array.prototype.slice.call(row.querySelectorAll('.course-menu [role="menuitem"]'));
    if (!items.length) return;
    var index = items.indexOf(document.activeElement);
    var next = null;
    if (event.key === 'ArrowDown') next = index < 0 ? items[0] : items[(index + 1) % items.length];
    else if (event.key === 'ArrowUp') next = index < 0 ? items[items.length - 1] : items[(index - 1 + items.length) % items.length];
    else if (event.key === 'Home') next = items[0];
    else if (event.key === 'End') next = items[items.length - 1];
    if (!next) return;
    event.preventDefault();
    next.focus();
  });

  document.addEventListener('click', function (event) {
    if (event.defaultPrevented) return;
    var routeLink = event.target.closest('a[href^="#/"]');
    if (routeLink) {
      event.preventDefault();
      go(routeLink.getAttribute('href'));
      return;
    }
    if (!event.target.closest('.sidebar-course-row')) closeCourseMenus();
    if (event.target.closest('[data-menu]')) {
      sidebar.classList.add('open');
      scrim.classList.add('show');
    }
    if (event.target.closest('[data-close-menu]') || event.target === scrim) {
      sidebar.classList.remove('open');
      scrim.classList.remove('show');
    }
  });

  function renderAfterNavigation() {
    sidebar.classList.remove('open');
    scrim.classList.remove('show');
    if (state.session && state.session.done && parseHash().view === 'practice') state.session = null;
    render();
  }

  window.addEventListener('popstate', renderAfterNavigation);
  window.addEventListener('hashchange', function () {
    if (!location.hash) return;
    var path = routePath(parseHash());
    history.replaceState(null, '', path);
    renderAfterNavigation();
  });

  if (location.hash.indexOf('#/') === 0) {
    history.replaceState(null, '', routePath(parseHash()));
  }
  render();
  }

  STORE.init().then(function () {
    user = STORE.currentUser();
    if (!user) {
      var next = location.pathname + (location.hash || '');
      location.replace('/login/?next=' + encodeURIComponent(next));
      return;
    }
    stats = STORE.stats();
    startApp();
  }).catch(function () {
    var next = location.pathname + (location.hash || '');
    location.replace('/login/?next=' + encodeURIComponent(next));
  });
})();
