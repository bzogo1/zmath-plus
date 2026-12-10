import { readFile, stat } from 'fs/promises';
import path from 'path';
import { injectSiteNav } from '../site-nav.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SITE_DIR = path.join(process.cwd(), 'site');
const PUBLIC_DIR = path.join(process.cwd(), 'public');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.csv': 'text/csv; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.wasm': 'application/wasm',
};

async function isFile(p) {
  try {
    return (await stat(p)).isFile();
  } catch {
    return false;
  }
}

function safeJoin(base, ...parts) {
  const resolved = path.resolve(base, ...parts);
  if (resolved !== base && !resolved.startsWith(base + path.sep)) return null;
  return resolved;
}

const CACHE_HEADERS = {
  'cache-control': 'public, max-age=0, must-revalidate',
};

async function serveFile(filePath, contentType) {
  const data = await readFile(filePath);
  return new Response(new Uint8Array(data), {
    headers: {
      'content-type': contentType,
      ...CACHE_HEADERS,
    },
  });
}

async function serveHtml(filePath, pathname) {
  const data = await readFile(filePath);
  const html = injectSiteNav(data.toString('utf8'), pathname);
  return new Response(html, {
    headers: {
      'content-type': MIME['.html'],
      ...CACHE_HEADERS,
    },
  });
}

async function resolve(slug, pathname) {
  const rel = Array.isArray(slug) ? slug.join('/') : slug || '';
  const clean = rel.replace(/^\/+|\/+$/g, '');

  const legacyRoute = clean.match(/^dashboard\/(overview|courses|practice|progress|settings|account|my-courses)(?:\/(.*))?$/);
  if (legacyRoute) {
    const view = legacyRoute[1] === 'overview' ? 'dashboard' : legacyRoute[1];
    const suffix = legacyRoute[2] ? `/${legacyRoute[2]}` : '';
    return new Response(null, {
      status: 308,
      headers: { location: `/${view}${suffix}` },
    });
  }

  // Static assets (JS, CSS, images, PDFs, ...) are served from public/.
  if (clean) {
    const assetPath = safeJoin(PUBLIC_DIR, clean);
    if (assetPath && (await isFile(assetPath))) {
      const ext = path.extname(clean).toLowerCase();
      return serveFile(assetPath, MIME[ext] || 'application/octet-stream');
    }
  }

  // HTML pages: directory index first, then explicit .html file.
  const candidates = [];
  if (!clean || clean === 'index.html') {
    candidates.push('index.html');
  } else {
    candidates.push(path.join(clean, 'index.html'));
    if (clean.endsWith('.html')) candidates.push(clean);
    candidates.push(clean + '.html');
  }

  for (const c of candidates) {
    const filePath = safeJoin(SITE_DIR, c);
    if (filePath && (await isFile(filePath))) {
      return serveHtml(filePath, pathname);
    }
  }

  if (
    clean === 'dashboard' ||
    /^(courses|practice|learn)(\/[^/]+)*$/.test(clean) ||
    /^(progress|settings|account|my-courses)$/.test(clean)
  ) {
    return serveHtml(path.join(SITE_DIR, 'dashboard', 'index.html'), pathname);
  }

  return new Response('Not found', { status: 404 });
}

export async function GET(request, { params }) {
  const { slug } = await params;
  return resolve(slug, new URL(request.url).pathname);
}

export async function HEAD(request, context) {
  const res = await GET(request, context);
  return new Response(null, { status: res.status, headers: res.headers });
}
