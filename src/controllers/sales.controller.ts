import { FastifyRequest, FastifyReply } from 'fastify';
import { salesService } from '../services/sales.service';
import { handleServiceError } from '../utils/responses';

export const salesController = {
  createPhysicalSale: async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const result = await salesService.createPhysicalSale(request.user as any, request.body as any);
      reply.send(result);
    } catch (error) {
      handleServiceError(reply, error);
    }
  }
};
