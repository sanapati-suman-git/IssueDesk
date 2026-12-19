import { createHmac, timingSafeEqual } from 'node:crypto';

const COOKIE = 'issuedesk_session';
const SESSION_SECONDS = 8 * 60 * 60;

function getSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 64) {
    throw new Error('AUTH_SECRET must contain at least 64 characters.');
  }
  return secret;
}

function sign(value) {
  return createHmac('sha256', getSecret())
    .update(value)
    .digest('base64url');
}

export function createSessionToken(user) {
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    sub: user._id.toString(),
    sv: user.sessionVersion,
    iat: now,
    exp: now + SESSION_SECONDS
  };

  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${encoded}.${sign(encoded)}`;
}

export function verifySessionToken(token) {
  if (typeof token !== 'string' || token.length > 2048) return null;

  const parts = token.split('.');
  if (parts.length !== 2) return null;

  try {
    const [encoded, signature] = parts;
    const expected = sign(encoded);
    const actualBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expected);

    if (
      actualBuffer.length !== expectedBuffer.length ||
      !timingSafeEqual(actualBuffer, expectedBuffer)
    ) return null;

    const payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    );

    if (
      typeof payload.sub !== 'string' ||
      !Number.isSafeInteger(payload.sv) ||
      !Number.isSafeInteger(payload.exp) ||
      payload.exp <= Math.floor(Date.now() / 1000)
    ) return null;

    return payload;
  } catch {
    return null;
  }
}

export function setSessionCookie(response, user) {
  response.cookie(COOKIE, createSessionToken(user), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/',
    maxAge: SESSION_SECONDS * 1000
  });
}

export function clearSessionCookie(response) {
  response.clearCookie(COOKIE, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/'
  });
}

export function readSessionCookie(request) {
  const header = request.headers.cookie || '';
  const entry = header.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE}=`));

  if (!entry) return null;

  try {
    return decodeURIComponent(entry.slice(COOKIE.length + 1));
  } catch {
    return null;
  }
}
