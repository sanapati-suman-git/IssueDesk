import { ZodError } from 'zod';
import { ApiError } from '../utils/ApiError.js';

function safePath(path) {
  return path
    .filter((segment) => typeof segment === 'string' && /^[A-Za-z_][A-Za-z0-9_-]{0,63}$/.test(segment))
    .slice(0, 8)
    .join('.');
}

function safeValidationDetails(issues) {
  const paths = [...new Set(issues.map(({ path }) => safePath(path)).filter(Boolean))];
  if (paths.length === 0) {
    return [{ message: 'Invalid value.' }];
  }
  return paths.map((path) => ({ path, message: 'Invalid value.' }));
}

function diagnosticToken(value, fallback) {
  return typeof value === 'string' && /^[A-Za-z][A-Za-z0-9_]{0,63}$/.test(value)
    ? value
    : fallback;
}

function logInternalError(error) {
  console.error('Unhandled API error', {
    name: diagnosticToken(error.name, 'Error'),
    code: diagnosticToken(error.code, 'UNCLASSIFIED')
  });
}

export function errorHandler(error, _request, response, next) {
  if (response.headersSent) {
    return next(error);
  }

  if (error instanceof ZodError) {
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Request validation failed.',
        details: safeValidationDetails(error.issues)
      }
    });
  }

  if (error instanceof ApiError) {
    return response.status(error.status).json({
      error: {
        code: error.code,
        message: error.message,
        ...(error.details ? { details: error.details } : {})
      }
    });
  }

  if (error instanceof SyntaxError && 'body' in error) {
    return response.status(400).json({
      error: { code: 'INVALID_JSON', message: 'Request body must be valid JSON.' }
    });
  }

  if (error.type === 'entity.too.large' || error.status === 413) {
    return response.status(413).json({
      error: { code: 'PAYLOAD_TOO_LARGE', message: 'Request body exceeds the allowed size.' }
    });
  }

  logInternalError(error);
  return response.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred.' }
  });
}
