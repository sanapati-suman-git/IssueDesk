import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import {
  readSessionCookie,
  verifySessionToken
} from '../utils/tokens.js';

export async function requireAuth(request, _response, next) {
  try {
    const token = readSessionCookie(request);
    const payload = token && verifySessionToken(token);

    if (!payload) {
      throw new ApiError(401, 'UNAUTHENTICATED', 'Please log in.');
    }

    const user = await User.findById(payload.sub);

    if (
      !user ||
      !user.active ||
      user.sessionVersion !== payload.sv
    ) {
      throw new ApiError(401, 'SESSION_INVALID', 'Your session is no longer valid.');
    }

    request.user = user;
    request.workspaceId = user.workspaceId;
    next();
  } catch (error) {
    next(error);
  }
}
