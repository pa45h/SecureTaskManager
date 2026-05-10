import type { Request, Response } from 'express';
import { env } from '../config/env';
import { registerUser, loginUser } from '../services/auth.service';

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: env.NODE_ENV === 'production',
  path: '/'
};

const sendSession = (res: Response, session: { token: string; user: unknown }, statusCode: number) => {
  res.cookie('auth_token', session.token, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
  return res.status(statusCode).json(session);
};

export const register = async (req: Request, res: Response) => {
  const session = await registerUser(req.body);
  return sendSession(res, session, 201);
};

export const login = async (req: Request, res: Response) => {
  const session = await loginUser(req.body);
  return sendSession(res, session, 200);
};

export const me = async (req: Request, res: Response) => {
  return res.json({ user: req.user });
};

export const logout = async (_req: Request, res: Response) => {
  res.clearCookie('auth_token', cookieOptions);
  return res.json({ message: 'Logged out successfully' });
};
