import { FastifyRequest, FastifyReply } from 'fastify';
import { salesService } from '../services/sales.service';
import { handleServiceError } from '../utils/responses';

export const salesController = {
  createPhysicalSale: async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      console.log('Raw request body:', request.body);
      console.log('Request headers:', request.headers);
      console.log('User from request:', request.user);
      
      const result = await salesService.createPhysicalSale(request.user as any, request.body as any);
      reply.send(result);
    } catch (error) {
      console.error('Error in createPhysicalSale:', error);
      handleServiceError(reply, error);
    }
  }
};
