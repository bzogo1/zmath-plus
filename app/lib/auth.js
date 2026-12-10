import { createNeonAuth } from '@neon/auth/next/server';

const baseUrl = process.env.NEON_AUTH_BASE_URL;
const cookieSecret = process.env.NEON_AUTH_COOKIE_SECRET;

if (!baseUrl) {
  throw new Error('NEON_AUTH_BASE_URL is missing. Run `neon env pull` or `neon deploy`.');
}
if (!cookieSecret || cookieSecret.length < 32) {
  throw new Error('NEON_AUTH_COOKIE_SECRET must be set to at least 32 characters.');
}

export const auth = createNeonAuth({
  baseUrl,
  cookies: {
    secret: cookieSecret,
    sessionDataTtl: 300,
  },
});

export async function getSessionUser() {
  const { data, error } = await auth.getSession();
  if (error || !data?.user) return null;
  return data.user;
}
