import { FastifyInstance } from 'fastify';
import { userController } from '../controllers/user.controller';

export const registerUserRoutes = async (app: FastifyInstance) => {
  app.get('/user/profile', { preHandler: [app.authenticate] }, userController.getProfile);
  app.put('/user/profile', { preHandler: [app.authenticate] }, userController.updateProfile);
  app.post('/user/forgot-password', userController.forgotPassword);
  app.post('/user/change-password', { preHandler: [app.authenticate] }, userController.changePassword);
  app.delete('/user/delete-account', { preHandler: [app.authenticate] }, userController.deleteAccount);
};
