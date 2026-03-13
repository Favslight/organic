import { FastifyInstance } from 'fastify';
import { salesController } from '../controllers/sales.controller';

export const registerSalesRoutes = async (app: FastifyInstance) => {
  app.post('/sales/physical-sale', { preHandler: [app.authenticate, app.requireSalesGirl] }, salesController.createPhysicalSale);
};
