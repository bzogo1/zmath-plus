/* Build the dashboard's lesson data from the course books in public/<course>.
   The books already contain the real unit summaries, key-rule sheets, method
   flowcharts, notes and worked examples. Running the book data scripts in a
   tiny sandbox lets us copy that content into the dashboard without shipping
   the whole interactive book on every page.

   Usage: node scripts/build-curriculum.mjs
*/
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const OUT_DIR = path.join(process.cwd(), 'public', 'dashboard', 'curriculum');

const COURSES = [
  'algebra-1',
  'algebra-2',
  'ap-calculus-ab',
  'ap-calculus-bc',
  'ap-computer-science-a',
  'ap-physics-1',
  'ap-physics-c-mechanics',
  'ap-precalculus',
  'ap-statistics',
  'discrete-math',
  'geometry',
  'linear-algebra',
  'multivariable-calculus',
  'pde',
  'trigonometry',
];

function fakeElement() {
  return {
    style: {},
    dataset: {},
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    setAttribute() {},
    getAttribute() { return null; },
    appendChild() {},
    addEventListener() {},
    removeEventListener() {},
    querySelectorAll() { return []; },
    querySelector() { return null; },
    click() {},
    focus() {},
    blur() {},
    getBoundingClientRect() { return { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 }; },
    innerHTML: '',
    textContent: '',
    hidden: false,
    children: [],
    offsetHeight: 0,
    offsetWidth: 0,
  };
}

function fakeDocument() {
  return {
    readyState: 'loading',
    createElement: fakeElement,
    createElementNS: fakeElement,
    head: fakeElement(),
    body: fakeElement(),
    documentElement: fakeElement(),
    addEventListener() {},
    removeEventListener() {},
    querySelectorAll() { return []; },
    querySelector() { return null; },
    getElementById() { return null; },
    getElementsByClassName() { return []; },
    createTextNode: fakeElement,
    title: '',
    execCommand() {},
    getSelection() { return { removeAllRanges() {}, addRange() {} }; },
    write() {},
    open() {},
    close() {},
  };
}

function seededMath() {
  const m = Object.create(Math);
  let seed = 0x2f6e2b1;
  m.random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  return m;
}

function sandboxFor() {
  const sandbox = {
    console,
    Math: seededMath(),
    JSON,
    Date,
    Object,
    Array,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
    RangeError,
    Set,
    Map,
    Promise,
    Intl,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    setTimeout: () => 0,
    clearTimeout() {},
    setInterval: () => 0,
    clearInterval() {},
    requestAnimationFrame: () => 0,
    cancelAnimationFrame() {},
    addEventListener() {},
    removeEventListener() {},
    document: fakeDocument(),
    localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
    sessionStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
    location: { pathname: '/', hash: '', href: 'http://localhost/' },
    navigator: { userAgent: '' },
    fetch: () => Promise.reject(new Error('offline')),
    getComputedStyle: () => ({ getPropertyValue() { return ''; } }),
    MutationObserver: class { observe() {} disconnect() {} },
    IntersectionObserver: class { observe() {} disconnect() {} },
    history: { replaceState() {}, pushState() {} },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    alert() {},
    confirm() { return false; },
    print() {},
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;
  return sandbox;
}

function loadCatalog() {
  const sandbox = sandboxFor();
  vm.createContext(sandbox);
  const file = path.join(process.cwd(), 'public', 'platform', 'catalog.js');
  vm.runInContext(fs.readFileSync(file, 'utf8'), sandbox, { filename: file });
  return sandbox.ZM_CATALOG;
}

const CATALOG = loadCatalog();
const catalogCourse = (id) => CATALOG.byId[id] || null;

function scriptsFor(course) {
  const html = fs.readFileSync(path.join(process.cwd(), 'site', course, 'index.html'), 'utf8');
  return [...html.matchAll(/<script[^>]+src="([^"]+)"/g)]
    .map((match) => match[1])
    .filter((src) => !/^https?:/.test(src))
    .map((src) => {
      const clean = src.split('?')[0];
      return clean.startsWith('../')
        ? path.join(process.cwd(), 'public', clean)
        : path.join(process.cwd(), 'public', course, clean);
    });
}

function runFile(sandbox, file) {
  if (!fs.existsSync(file)) return;
  try {
    vm.runInContext(fs.readFileSync(file, 'utf8'), sandbox, { filename: file });
  } catch (error) {
    console.warn(`  warning: ${path.relative(process.cwd(), file)}: ${error.message}`);
  }
}

function findFile(course, name) {
  return path.join(process.cwd(), 'public', course, name);
}

function expandFractions(html) {
  return String(html || '').replace(/\{\{([^{}]+)\|([^{}]+)\}\}/g, (_, top, bottom) =>
    '<span class="frc"><span>' + top + '</span><span>' + bottom + '</span></span>',
  );
}

function escapeText(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripInlineQuestions(html) {
  // The books embed little self-check widgets in the lesson HTML. They are
  // wired by book-only scripts, so keep the prose and worked examples and
  // drop the dead inputs.
  return String(html || '').replace(/<div class="ty"[\s\S]*?<\/div>/g, '');
}

function blankUnit(unit, index) {
  return {
    id: unit.id,
    num: index + 1,
    label: unit.name,
    short: unit.name,
    name: unit.name,
    sub: '',
    color: '',
    learn: '',
    sheet: [],
    flow: null,
  };
}

function unitList(courseId) {
  const course = catalogCourse(courseId);
  return course && Array.isArray(course.units) ? course.units : [];
}

function digestUnit(unit) {
  return {
    id: unit.id,
    num: unit.num,
    label: unit.label,
    short: unit.short,
    name: unit.name,
    sub: unit.sub || '',
    color: unit.c || '',
    learn: unit.learn ? stripInlineQuestions(unit.learn) : '',
    sheet: Array.isArray(unit.sheet) ? unit.sheet : [],
    flow: unit.flow
      ? {
          label: unit.flow.label || '',
          lead: unit.flow.lead || '',
          start: unit.flow.start || '',
          q: unit.flow.q || '',
          end: unit.flow.end || '',
          nodes: unit.flow.M || {},
        }
      : null,
  };
}

function buildZCourse(course) {
  const sandbox = sandboxFor();
  vm.createContext(sandbox);
  for (const file of scriptsFor(course)) runFile(sandbox, file);
  const ZC = sandbox.ZC;
  if (!ZC || !Array.isArray(ZC.units)) return null;
  return {
    units: ZC.units.map(digestUnit),
    strands: Array.isArray(ZC.strands) ? ZC.strands : [],
    mapNote: ZC.mapNote || '',
  };
}

/* ---------- shared lesson-note pieces ---------- */

function practiceSetHTML(set, index) {
  const formulas = Array.isArray(set.formulas) ? set.formulas : [];
  const probs = Array.isArray(set.probs) ? set.probs : [];
  const formulaHTML = formulas.map((item) => {
    if (Array.isArray(item)) return '<p><b>' + (item[0] || 'Rule') + '.</b> ' + (item[1] || '') + '</p>';
    return item || '';
  }).join('');
  const first = probs[0];
  const example = first
    ? (Array.isArray(first)
      ? '<div class="we"><b class="q">' + (first[0] || '') + '</b><p>' + (first[1] || '') + '</p></div>'
      : '<div class="we"><b class="q">' + (first.q || '') + '</b><p>' + (first.a || '') + '</p></div>')
    : '';
  return '<h4>' + (set.title || 'Practice set ' + (index + 1)) + '</h4>' +
    (set.sub ? '<p class="lesson-summary">' + set.sub + '</p>' : '') +
    (formulaHTML ? '<div class="lesson-formulas">' + formulaHTML + '</div>' : '') +
    example;
}

function buildFromSets(courseId, setsById) {
  return unitList(courseId).map((unit, index) => {
    const entry = blankUnit(unit, index);
    const sets = Array.isArray(setsById[unit.id]) ? setsById[unit.id] : [];
    const selected = sets.slice(0, 2);
    if (selected.length) {
      entry.learn = selected.map(practiceSetHTML).join('');
      entry.sub = selected[0].sub || '';
    }
    return entry;
  });
}

/* ---------- Algebra 2 ---------- */

function buildAlgebra2() {
  const sandbox = sandboxFor();
  vm.createContext(sandbox);
  for (const file of ['practice.js', 'gen.js', 'pro.js']) runFile(sandbox, findFile('algebra-2', file));

  const setsById = {};
  const sets = sandbox.A2PRACTICE && Array.isArray(sandbox.A2PRACTICE.sets) ? sandbox.A2PRACTICE.sets : [];
  sets.forEach((set) => {
    if (!set || !set.unit) return;
    if (!setsById[set.unit]) setsById[set.unit] = [];
    setsById[set.unit].push(set);
  });

  return unitList('algebra-2').map((unit, index) => {
    const entry = blankUnit(unit, index);
    const ownSets = (setsById[unit.id] || []).slice(0, 2);
    let learn = '';

    if (ownSets.length) {
      learn += ownSets.map(practiceSetHTML).join('');
      entry.sub = ownSets[0].sub || '';
    } else if (sandbox.A2GEN && sandbox.A2GEN.has && sandbox.A2GEN.has(unit.id)) {
      const examples = sandbox.A2GEN.build([unit.id], 2);
      if (examples.length) {
        learn += '<h4>Worked examples</h4>' + examples.map((problem) =>
          '<div class="we"><b class="q">' + (problem.q || '') + '</b><p>' + (problem.a || '') + '</p></div>',
        ).join('');
        learn += '<p class="lesson-summary">New numbers each time you practice this unit. The checkpoint uses the same skills.</p>';
      }
      const topicNames = [...new Set((sandbox.A2GEN.GEN[unit.id] || []).map((item) => item[2] || item[0]).filter(Boolean))];
      if (topicNames.length) entry.sub = topicNames.slice(0, 3).join(' · ');
    }

    const sheet = sandbox.A2PRO && sandbox.A2PRO.sheet ? sandbox.A2PRO.sheet(unit.id) : '';
    if (sheet) learn += '<h4>Key formulas</h4>' + sheet;
    if (!learn) {
      learn = '<p class="lesson-summary">This unit is part of the Algebra 2 course book. Read the key formulas, then use the checkpoint to test the same skills with new numbers.</p>';
    }
    entry.learn = '<div class="big"><b>' + escapeText(unit.name) + '.</b> ' +
      (entry.sub ? escapeText(entry.sub) : 'Build the algebraic tools this unit asks for, then prove them on a fresh checkpoint.') +
      '</div>' + expandFractions(learn);
    return entry;
  });
}

/* ---------- AP Statistics ---------- */

function buildStatistics() {
  const sandbox = sandboxFor();
  vm.createContext(sandbox);
  runFile(sandbox, findFile('ap-statistics', 'unit4sets.js'));
  const unitsets = fs.readFileSync(findFile('ap-statistics', 'unitsets.js'), 'utf8');
  try {
    vm.runInContext(unitsets.replace('window.UNITSETS =', 'window.__DATA = DATA; window.UNITSETS ='), sandbox, {
      filename: findFile('ap-statistics', 'unitsets.js'),
    });
  } catch (error) {
    console.warn(`  warning: ap-statistics/unitsets.js: ${error.message}`);
  }

  const data = sandbox.__DATA || {};
  const unit4 = sandbox.U4SETS && Array.isArray(sandbox.U4SETS.sets) ? sandbox.U4SETS.sets : [];
  return unitList('ap-statistics').map((unit, index) => {
    const entry = blankUnit(unit, index);
    const sets = unit.id === 'unit-4' ? unit4 : (data[unit.id] || []);
    if (sets.length) {
      entry.learn = sets.slice(0, 2).map(practiceSetHTML).join('');
      entry.sub = sets[0].sub || '';
    }
    entry.learn = '<div class="big"><b>' + escapeText(unit.name) + '.</b> ' +
      (entry.sub ? escapeText(entry.sub) : 'Use the unit\u2019s formulas, then prove you can choose and apply them without notes.') +
      '</div>' + entry.learn;
    return entry;
  });
}

/* ---------- Physics ---------- */

function buildPhysics(courseId, bookCourseId) {
  const sandbox = sandboxFor();
  vm.createContext(sandbox);
  runFile(sandbox, findFile('physics', 'core.js'));
  runFile(sandbox, findFile('physics', 'mech-course.js'));
  const book = sandbox.ZP && sandbox.ZP.C ? sandbox.ZP.C[bookCourseId] : null;
  if (!book || !Array.isArray(book.units)) return null;

  return unitList(courseId).map((unit, index) => {
    const entry = blankUnit(unit, index);
    const source = book.units[index];
    if (!source) return entry;
    entry.sub = source.blurb || '';
    const topics = Array.isArray(source.topics) ? source.topics : [];
    const deck = Array.isArray(source.deck) ? source.deck : [];
    const mistakes = Array.isArray(source.mistakes) ? source.mistakes : [];
    let learn = '';
    if (topics.length) {
      learn += topics.map((topic) =>
        '<h4>' + (topic[0] ? escapeText(topic[0]) + ' · ' : '') + escapeText(topic[1] || '') + '</h4>' + (topic[2] || ''),
      ).join('');
    }
    if (deck.length) {
      learn += '<h4>Key terms</h4><div class="voc">' + deck.map((card) =>
        '<div><b>' + escapeText(card[0] || '') + '</b> — ' + (card[1] || '') + '</div>',
      ).join('') + '</div>';
    }
    if (mistakes.length) {
      learn += '<h4>Common mistakes</h4><ul class="lesson-checks">' + mistakes.map((item) =>
        '<li>' + item + '</li>',
      ).join('') + '</ul>';
    }
    entry.learn = '<div class="big"><b>' + escapeText(unit.name) + '.</b> ' +
      (source.blurb ? escapeText(source.blurb) : 'Read the physical idea, then prove you can choose the right model without notes.') +
      '</div>' + learn;
    return entry;
  });
}

/* ---------- AP Computer Science A ---------- */

function buildComputerScience() {
  const sandbox = sandboxFor();
  vm.createContext(sandbox);
  runFile(sandbox, findFile('ap-computer-science-a', 'practice.js'));
  const practice = sandbox.PRACTICE;
  if (!practice || !practice.CARDS) return null;

  return unitList('ap-computer-science-a').map((unit, index) => {
    const entry = blankUnit(unit, index);
    const cards = Array.isArray(practice.CARDS[unit.id]) ? practice.CARDS[unit.id] : [];
    if (!cards.length) return entry;
    entry.sub = 'Java vocabulary and the exact rules the AP exam assumes you know.';
    entry.learn = '<div class="big"><b>' + escapeText(unit.name) + '.</b> Java vocabulary and the exact rules the AP exam assumes you know.</div>' +
      '<p class="lesson-summary">Read each term, then explain it without looking. The checkpoint asks you to trace and reason about code, not just recall definitions.</p>' +
      '<h4>Key terms</h4><div class="voc">' + cards.map((card) =>
        '<div><b>' + escapeText(card[0] || '') + '</b> — ' + (card[1] || '') + '</div>',
      ).join('') + '</div>';
    return entry;
  });
}

/* ---------- build all files ---------- */

const BUILDERS = {
  'algebra-2': buildAlgebra2,
  'ap-statistics': buildStatistics,
  'ap-physics-1': () => buildPhysics('ap-physics-1', 'p1'),
  'ap-physics-c-mechanics': () => buildPhysics('ap-physics-c-mechanics', 'cm'),
  'ap-computer-science-a': buildComputerScience,
};

fs.mkdirSync(OUT_DIR, { recursive: true });
let written = 0;
for (const course of COURSES) {
  let data = BUILDERS[course] ? BUILDERS[course]() : buildZCourse(course);
  if (Array.isArray(data)) data = { units: data, strands: [], mapNote: '' };
  if (!data) {
    console.warn(`skip ${course}: no usable course data`);
    continue;
  }
  const payload = `/* Generated by scripts/build-curriculum.mjs from site/${course}/index.html. Do not edit by hand. */\n(function () {\n  var data = ${JSON.stringify(data)};\n  var root = window.ZM_CURRICULUM || (window.ZM_CURRICULUM = { courses: {} });\n  root.add ? root.add('${course}', data) : (root.courses['${course}'] = data);\n})();\n`;
  fs.writeFileSync(path.join(OUT_DIR, `${course}.js`), payload);
  written += 1;
  console.log(`${course}: ${data.units.length} units, ${(payload.length / 1024).toFixed(0)} KB`);
}
console.log(`wrote ${written} curriculum files to ${path.relative(process.cwd(), OUT_DIR)}`);
