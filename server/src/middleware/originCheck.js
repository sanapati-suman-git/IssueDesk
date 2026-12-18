import { ApiError } from '../utils/ApiError.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export function originCheck(request, _response, next) {
  if (SAFE_METHODS.has(request.method)) return next();

  const origin = request.get('origin');

  // Allows command-line clients and server-to-server requests.
  if (!origin) return next();

  const allowed = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((value) => value.trim());

  if (!allowed.includes(origin)) {
    return next(new ApiError(
      403,
      'ORIGIN_NOT_ALLOWED',
      'Request origin is not allowed.'
    ));
  }

  next();
}
