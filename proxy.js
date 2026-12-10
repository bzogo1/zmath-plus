import { auth } from './app/lib/auth.js';

const PUBLIC_ROUTES = [
  '/',
  '/index.html',
  '/api',
  '/platform',
  '/apexam',
  '/physics',
  '/algebra-1',
  '/algebra-2',
  '/ap-calculus-ab',
  '/ap-calculus-bc',
  '/ap-computer-science-a',
  '/ap-physics-1',
  '/ap-physics-c-mechanics',
  '/ap-precalculus',
  '/ap-statistics',
  '/calc-lab',
  '/discrete-math',
  '/doral',
  '/frontiers',
  '/geometry',
  '/linear-algebra',
  '/login',
  '/multivariable-calculus',
  '/pde',
  '/signup',
  '/trigonometry',
];

export default auth.middleware({
  loginUrl: '/login/',
  publicRoutes: PUBLIC_ROUTES,
});

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
