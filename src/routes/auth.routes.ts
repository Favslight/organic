import { FastifyInstance } from 'fastify';
import { authController } from '../controllers/auth.controller';

export const registerAuthRoutes = async (app: FastifyInstance) => {
  app.post('/auth/signup', authController.signup);
  app.post('/auth/login', authController.login);
};
