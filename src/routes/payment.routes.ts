import { FastifyInstance } from 'fastify';
import { paymentController } from '../controllers/payment.controller';

export const registerPaymentRoutes = async (app: FastifyInstance) => {
  app.post('/payments/initialize', { preHandler: [app.authenticate, app.requireCustomer] }, paymentController.initializePayment);
  app.post('/payments/verify/:orderId', { preHandler: [app.authenticate, app.requireAdmin] }, paymentController.verifyPayment);
  app.post('/payments/reject/:orderId', { preHandler: [app.authenticate, app.requireAdmin] }, paymentController.rejectPayment);
};
