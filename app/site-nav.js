// Site-wide persistent navbar, injected into every HTML page by the catch-all route.
// Links use a relative root prefix so the bar keeps working when the site is
// served from a subpath (e.g. a GitHub Pages project site).

const NAV_ITEMS = [
  { key: 'math', label: 'Math', href: '#math' },
  { key: 'statistics', label: 'Statistics', href: 'ap-statistics/' },
  { key: 'science', label: 'Science', href: '#science' },
  { key: 'cs', label: 'Computer Science', href: '#cs' },
  { key: 'frontiers', label: 'Frontiers', href: '#frontiers' },
  { key: 'signup', label: 'Sign up', href: 'signup/', className: 'zsitebar-signup' },
];

const MATH_PAGES = new Set([
  'algebra-1',
  'geometry',
  'algebra-2',
  'ap-precalculus',
  'ap-calculus-ab',
  'ap-calculus-bc',
  'trigonometry',
  'linear-algebra',
  'discrete-math',
  'multivariable-calculus',
  'pde',
  'calc-lab',
]);

const SCIENCE_PAGES = new Set(['ap-physics-1', 'ap-physics-c-mechanics']);

function activeKey(pathname) {
  const first = pathname.split('/').filter(Boolean)[0] || '';
  if (MATH_PAGES.has(first)) return 'math';
  if (SCIENCE_PAGES.has(first)) return 'science';
  if (first === 'ap-statistics') return 'statistics';
  if (first === 'ap-computer-science-a') return 'cs';
  if (first === 'frontiers') return 'frontiers';
  if (first === 'signup') return 'signup';
  return '';
}

// Number of directories to climb from the current request back to the site root.
export function rootPrefix(pathname) {
  const dir = pathname.slice(0, pathname.lastIndexOf('/') + 1);
  const depth = Math.max(0, (dir.match(/\//g) || []).length - 1);
  return depth ? '../'.repeat(depth) : './';
}

export const SITE_NAV_STYLE = `<style id="zsitebar-style">
:root{--zsitebar-h:44px}
#zsitebar{position:sticky;top:0;z-index:15;background:#fff;color:#111;border-bottom:3px double #111;font-family:'EB Garamond',Georgia,'Times New Roman',serif;line-height:1.25;text-align:left}
#zsitebar *{box-sizing:border-box}
#zsitebar .zsitebar-in{max-width:1180px;margin:0 auto;padding:5px 16px;display:flex;align-items:center;gap:12px;min-height:44px}
#zsitebar a{color:#111;text-decoration:none;border:0;background:transparent;font-style:normal;font-weight:600}
#zsitebar .zsitebar-brand{flex:none;display:inline-flex;align-items:center;font-size:22px;font-weight:800;letter-spacing:-.4px;white-space:nowrap}
#zsitebar .zsitebar-brand .z{display:inline-block;background:#111;color:#fff;border-radius:4px;padding:0 .2em;margin-right:.05em;line-height:1.2}
#zsitebar .zsitebar-sep{flex:none;width:1px;height:22px;background:#111;opacity:.3}
#zsitebar .zsitebar-links{display:flex;align-items:center;gap:1px;flex:1;min-width:0;overflow-x:auto;scrollbar-width:none;-ms-overflow-style:none;padding:5px 0}
#zsitebar .zsitebar-links::-webkit-scrollbar{display:none}
#zsitebar .zsitebar-links a{flex:none;white-space:nowrap;padding:5px 10px;border-radius:999px;font-size:16px}
#zsitebar .zsitebar-links a:hover{background:#eef1f4}
#zsitebar .zsitebar-links a:focus-visible{outline:2px solid #111;outline-offset:0}
#zsitebar .zsitebar-links a[aria-current="true"]{background:#111;color:#fff}
#zsitebar .zsitebar-links a.zsitebar-signup{background:#111;color:#fff;margin-left:6px;padding:5px 14px}
#zsitebar .zsitebar-links a.zsitebar-signup:hover{background:#000}
#zsitebar .zsitebar-links a.zsitebar-signup[aria-current="true"]{outline:2px solid #111;outline-offset:2px}
#zsitebar .zsitebar-signin{flex:none;white-space:nowrap;font-size:16px;padding:5px 14px;background:#111;color:#fff;border-radius:999px;line-height:1.25}
#zsitebar .zsitebar-signin:hover{background:#000;color:#fff}
#zsitebar .zsitebar-signin[aria-current="page"]{outline:2px solid #111;outline-offset:2px}
html{scroll-padding-top:calc(var(--zsitebar-h) + 12px)}
body > header .zm-count{top:calc(var(--zsitebar-h) + 8px)!important}
@media (max-width:680px){#zsitebar .zsitebar-in{padding:5px 10px;gap:8px}#zsitebar .zsitebar-brand{font-size:19px}#zsitebar .zsitebar-links a{font-size:14.5px;padding:4px 8px}#zsitebar .zsitebar-signin{font-size:14.5px;padding:4px 8px}}
/* Page transitions: cross-document navigations fade the new page over the old
   one, so there is no white flash or loading state between pages. */
@view-transition{navigation:auto}
::view-transition-old(root){animation:none;opacity:1}
::view-transition-new(root){animation:zsite-vt-in .28s cubic-bezier(.22,.61,.36,1) both}
@keyframes zsite-vt-in{from{opacity:0}to{opacity:1}}
@keyframes zsite-page-in{from{opacity:0}to{opacity:1}}
body{animation:zsite-page-in .32s cubic-bezier(.22,.61,.36,1) both}
html.vt-arrival body{animation:none}
@media (prefers-reduced-motion:reduce){::view-transition-old(root),::view-transition-new(root){animation:none!important}body{animation:none!important}}
@media print{#zsitebar{display:none}}
</style>`;

export function siteNavHTML(pathname) {
  const path = pathname || '/';
  const root = rootPrefix(path);
  const active = activeKey(path);
  const onLogin = (path.split('/').filter(Boolean)[0] || '') === 'login';
  const signIn = `<a class="zsitebar-signin" href="${root}login/" data-zm-auth${onLogin ? ' aria-current="page"' : ''}>Sign in</a>`;
  const links = NAV_ITEMS.map((item) => {
    const current = item.key === active ? ' aria-current="true"' : '';
    const cls = item.className ? ` class="${item.className}"` : '';
    return `<a href="${root}${item.href}"${cls}${current}>${item.label}</a>`;
  }).join('');

  return `<div id="zsitebar" data-zm-root="${root}">
<div class="zsitebar-in">
<a class="zsitebar-brand" href="${root}" title="Z-Math home"><span class="z" aria-hidden="true">Z</span>-Math</a>
<span class="zsitebar-sep" aria-hidden="true"></span>
${signIn}
<div class="zsitebar-links" role="navigation" aria-label="Main navigation">${links}</div>
</div>
</div>
<script id="zsitebar-js">(function(){
  var bar = document.getElementById('zsitebar');
  if (!bar) return;
  addEventListener('pagereveal', function (e) {
    if (e && e.viewTransition) document.documentElement.classList.add('vt-arrival');
  });
  function fit(){
    var h = bar.offsetHeight || 44;
    document.documentElement.style.setProperty('--zsitebar-h', h + 'px');
    var els = document.querySelectorAll('nav, .nav, .secnav, .jump, .pick, .toc');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el === bar || el.closest('#zsitebar')) continue;
      if (getComputedStyle(el).position !== 'sticky') continue;
      if (el.getAttribute('data-zs-shifted') === '1') el.style.top = '';
      var base = parseFloat(getComputedStyle(el).top);
      if (isNaN(base)) continue;
      el.style.top = (base + h) + 'px';
      el.setAttribute('data-zs-shifted', '1');
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fit);
  fit();
  addEventListener('load', fit);
  var rt;
  addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(fit, 80); });

  var root = bar.getAttribute('data-zm-root') || './';
  var CO = {};
  ['algebra-1','geometry','algebra-2','ap-precalculus','ap-calculus-ab','ap-calculus-bc','trigonometry','linear-algebra','discrete-math','multivariable-calculus','pde','ap-statistics','ap-physics-1','ap-physics-c-mechanics','ap-computer-science-a'].forEach(function(c){ CO[c] = 1; });
  var user = null;
  try {
    var raw = localStorage.getItem('zmath:session:v1') || sessionStorage.getItem('zmath:session:v1');
    var s = JSON.parse(raw);
    if (s && s.email) user = s;
  } catch (e) {}
  var auth = bar.querySelector('[data-zm-auth]');
  if (auth && user) {
    auth.textContent = 'Dashboard';
    auth.setAttribute('href', root + 'dashboard/');
    auth.setAttribute('title', 'Open your Z-Math dashboard');
    var signup = bar.querySelector('.zsitebar-signup');
    if (signup) signup.style.display = 'none';
  }
  var course = (location.pathname.split('/').filter(Boolean)[0] || '');
  if (!user || !CO[course]) return;
  function unitId() {
    var h = location.hash.replace(/^#/, '');
    return /^[a-z0-9-]{1,24}$/i.test(h) && h !== 'top' ? h : '';
  }
  function track() { if (window.ZMStore) window.ZMStore.touchCourse(course, unitId()); }
  var script = document.createElement('script');
  script.src = root + 'platform/store.js';
  script.onload = function(){ track(); };
  document.head.appendChild(script);
  addEventListener('hashchange', track);
  setInterval(function(){ if (document.visibilityState === 'visible' && window.ZMStore) window.ZMStore.addMinutes(course, 1); }, 60000);
})();</script>`;
}

export function injectSiteNav(html, pathname) {
  if (!html || html.indexOf('id="zsitebar"') !== -1) return html;
  // App shells (the student dashboard) provide their own chrome.
  if (/<meta\b[^>]*\bname=["']zm-shell["'][^>]*>/i.test(html)) return html;
  const nav = siteNavHTML(pathname);

  let out = html;
  if (/<\/head>/i.test(out)) {
    out = out.replace(/<\/head>/i, `${SITE_NAV_STYLE}</head>`);
  } else {
    out = SITE_NAV_STYLE + out;
  }

  const body = out.match(/<body\b[^>]*>/i);
  if (body && body.index !== undefined) {
    const at = body.index + body[0].length;
    out = out.slice(0, at) + nav + out.slice(at);
  } else {
    out = nav + out;
  }
  return out;
}
