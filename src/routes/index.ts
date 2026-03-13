import { FastifyInstance } from 'fastify';
import { registerAuthRoutes } from './auth.routes';
import { registerUserRoutes } from './user.routes';
import { registerAdminRoutes } from './admin.routes';
import { registerSalesRoutes } from './sales.routes';
import { registerProductRoutes } from './product.routes';
import { registerPaymentRoutes } from './payment.routes';

export const registerRoutes = async (app: FastifyInstance) => {
  await registerAuthRoutes(app);
  await registerUserRoutes(app);
  await registerAdminRoutes(app);
  await registerSalesRoutes(app);
  await registerProductRoutes(app);
  await registerPaymentRoutes(app);
};
