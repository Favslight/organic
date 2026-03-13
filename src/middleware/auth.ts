import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { JwtPayload } from '../types';

export const registerAuth = (app: FastifyInstance) => {
  app.decorate('authenticate', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      await request.jwtVerify();
    } catch (err) {
      reply.code(401).send({ message: 'Unauthorized' });
    }
  });
};

const requireRole = (role: JwtPayload['role']) => {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const user = request.user as JwtPayload | undefined;
    if (!user || user.role !== role) {
      reply.code(403).send({ message: 'Forbidden' });
    }
  };
};

export const requireAdmin = requireRole('admin');
export const requireSalesGirl = requireRole('sales_girl');
export const requireCustomer = requireRole('customer');
