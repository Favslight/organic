import { query } from '../db';
import { AppError } from '../utils/errors';
import { hashPassword } from '../utils/passwords';
import { JwtPayload } from '../types';

export const userService = {
  getProfile: async (user: JwtPayload) => {
    const result = await query('SELECT id, fullname, email, phone, role, created_at FROM users WHERE id = $1', [user.id]);
    if (!result.rowCount) {
      throw new AppError('User not found', 404);
    }
    return result.rows[0];
  },
  updateProfile: async (user: JwtPayload, payload: { fullname?: string; phone?: string }) => {
    const result = await query(
      'UPDATE users SET fullname = COALESCE($1, fullname), phone = COALESCE($2, phone) WHERE id = $3 RETURNING id, fullname, email, phone, role, created_at',
      [payload.fullname ?? null, payload.phone ?? null, user.id]
    );
    return result.rows[0];
  },
  forgotPassword: async (payload: { email: string }) => {
    const result = await query('SELECT id FROM users WHERE email = $1', [payload.email]);
    if (!result.rowCount) {
      return { message: 'If the email exists, a reset message has been sent.' };
    }
    return { message: 'Password reset flow is handled externally.' };
  },
  changePassword: async (user: JwtPayload, payload: { password: string }) => {
    const hashed = await hashPassword(payload.password);
    await query('UPDATE users SET password = $1 WHERE id = $2', [hashed, user.id]);
    return { message: 'Password updated' };
  },
  deleteAccount: async (user: JwtPayload) => {
    await query('DELETE FROM users WHERE id = $1', [user.id]);
    return { message: 'Account deleted' };
  }
};
