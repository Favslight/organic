import { query } from '../db';
import { AppError } from '../utils/errors';
import { hashPassword, verifyPassword } from '../utils/passwords';
import { JwtPayload } from '../types';
import { FastifyInstance } from 'fastify';

export const authService = {
  signup: async (payload: { fullname: string; email: string; phone: string; password: string }, app?: FastifyInstance) => {
    const existing = await query('SELECT id FROM users WHERE email = $1', [payload.email]);
    if (existing.rowCount) {
      throw new AppError('Email already in use', 400);
    }
    const hashed = await hashPassword(payload.password);
    const result = await query(
      'INSERT INTO users (fullname, email, phone, password, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, fullname, email, phone, role, created_at',
      [payload.fullname, payload.email, payload.phone, hashed, 'customer']
    );
    const user = result.rows[0];
    const token = app?.jwt.sign({ id: user.id, email: user.email, role: user.role } as JwtPayload, { expiresIn: '7d' }) ?? '';
    return { user, token };
  },
  login: async (payload: { email: string; password: string }, app?: FastifyInstance) => {
    const result = await query('SELECT id, fullname, email, phone, password, role, created_at FROM users WHERE email = $1', [payload.email]);
    if (!result.rowCount) {
      throw new AppError('Invalid credentials', 401);
    }
    const user = result.rows[0];
    const valid = await verifyPassword(payload.password, user.password);
    if (!valid) {
      throw new AppError('Invalid credentials', 401);
    }
    const token = app?.jwt.sign({ id: user.id, email: user.email, role: user.role } as JwtPayload, { expiresIn: '7d' }) ?? '';
    return { user: { id: user.id, fullname: user.fullname, email: user.email, phone: user.phone, role: user.role, created_at: user.created_at }, token };
  }
};
