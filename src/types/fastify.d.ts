import { FastifyInstance, FastifyRequest } from 'fastify';

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: any;
    requireAdmin: any;
    requireSalesGirl: any;
    requireCustomer: any;
  }

  interface FastifyRequest {
    rawBody?: string;
  }
}
