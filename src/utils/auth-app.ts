import { authService } from '../services/auth.service';
import { FastifyInstance } from 'fastify';

export const attachAuthApp = (app: FastifyInstance) => {
  const originalSignup = authService.signup.bind(authService);
  const originalLogin = authService.login.bind(authService);

  authService.signup = async (payload: any) => originalSignup(payload, app);
  authService.login = async (payload: any) => originalLogin(payload, app);
};
