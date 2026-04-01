import Fastify from 'fastify';
import jwt from '@fastify/jwt';
import { env } from './config/env';
import { registerPlugins } from './config/plugins';
import { registerRoutes } from './routes';
import { registerAuth, requireAdmin, requireCustomer, requireSalesGirl } from './middleware/auth';
import { attachAuthApp } from './utils/auth-app';

export const buildApp = async () => {
  const app = Fastify({ 
    logger: true,
    bodyLimit: 10 * 1024 * 1024 // 10MB body limit
  });

  await registerPlugins(app);

  await app.register(jwt, { secret: env.jwtSecret });
  registerAuth(app);
  app.decorate('requireAdmin', requireAdmin);
  app.decorate('requireSalesGirl', requireSalesGirl);
  app.decorate('requireCustomer', requireCustomer);

  attachAuthApp(app);

  await registerRoutes(app);

  app.setErrorHandler((error: any, _request, reply) => {
    app.log.error(error);
    const statusCode = error?.statusCode || 500;
    reply.code(statusCode).send({ message: error?.message || 'Internal server error' });
  });

  return app;
};
