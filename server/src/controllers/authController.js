import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { z } from 'zod';
import { User } from '../models/User.js';
import { Workspace } from '../models/Workspace.js';
import { ApiError } from '../utils/ApiError.js';
import {
  setSessionCookie,
  clearSessionCookie
} from '../utils/tokens.js';

const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(72),
  workspaceName: z.string().trim().min(2).max(100)
});

const loginSchema = z.object({
  workspaceSlug: z.string().trim().min(2).max(80).toLowerCase(),
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(72)
});

function slugify(value) {
  return value.toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 70);
}

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    workspaceId: user.workspaceId
  };
}

export async function register(request, response, next) {
  let session;

  try {
    const input = registerSchema.parse(
      request.validated?.body ?? request.body
    );

    if (Buffer.byteLength(input.password, 'utf8') > 72) {
      throw new ApiError(
        400,
        'PASSWORD_TOO_LONG',
        'Password must not exceed 72 UTF-8 bytes.'
      );
    }

    const email = input.email.toLowerCase();
    const passwordHash = await bcrypt.hash(input.password, 12);
    const baseSlug = slugify(input.workspaceName);

    if (!baseSlug) {
      throw new ApiError(
        400,
        'INVALID_WORKSPACE_NAME',
        'Choose a valid workspace name.'
      );
    }

    session = await mongoose.startSession();
    let createdUser;
    let createdWorkspace;

    await session.withTransaction(async () => {
      let slug = baseSlug;
      let suffix = 1;

      while (await Workspace.exists({ slug }).session(session)) {
        slug = `${baseSlug}-${suffix++}`;
      }

      const [workspace] = await Workspace.create([{
        name: input.workspaceName,
        slug
      }], { session });

      createdWorkspace = workspace;

      const [user] = await User.create([{
        workspaceId: workspace._id,
        name: input.name,
        email,
        passwordHash,
        role: 'admin'
      }], { session });

      createdUser = user;
    });

    setSessionCookie(response, createdUser);

    return response.status(201).json({
      data: {
        user: publicUser(createdUser),
        workspace: {
          id: createdWorkspace._id,
          name: createdWorkspace.name,
          slug: createdWorkspace.slug
        }
      }
    });
  } catch (error) {
    if (error?.code === 11000) {
      return next(new ApiError(
        409,
        'ACCOUNT_CONFLICT',
        'An account or workspace with these details already exists.'
      ));
    }
    next(error);
  } finally {
    if (session) await session.endSession();
  }
}

export async function login(request, response, next) {
  try {
    const input = loginSchema.parse(
      request.validated?.body ?? request.body
    );

    if (Buffer.byteLength(input.password, 'utf8') > 72) {
      throw new ApiError(
        400,
        'PASSWORD_TOO_LONG',
        'Invalid password.'
      );
    }

    const workspace = await Workspace.findOne({
      slug: input.workspaceSlug
    }).select('_id');

    if (!workspace) {
      throw new ApiError(
        401,
        'INVALID_CREDENTIALS',
        'Invalid workspace, email or password.'
      );
    }

    const user = await User.findOne({
      workspaceId: workspace._id,
      email: input.email.toLowerCase(),
      active: true
    }).select('+passwordHash');

    const matches = user
      ? await bcrypt.compare(input.password, user.passwordHash)
      : false;

    if (!matches) {
      throw new ApiError(
        401,
        'INVALID_CREDENTIALS',
        'Invalid workspace, email or password.'
      );
    }

    setSessionCookie(response, user);

    return response.json({
      data: { user: publicUser(user) }
    });
  } catch (error) {
    next(error);
  }
}

export async function logout(request, response, next) {
  try {
    await User.updateOne(
      { _id: request.user._id },
      { $inc: { sessionVersion: 1 } }
    );

    clearSessionCookie(response);

    return response.json({
      data: { message: 'Logged out successfully.' }
    });
  } catch (error) {
    next(error);
  }
}

export function me(request, response) {
  return response.json({
    data: { user: publicUser(request.user) }
  });
}
