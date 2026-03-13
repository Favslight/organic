import { FastifyRequest, FastifyReply } from 'fastify';
import { paymentService } from '../services/payment.service';
import { handleServiceError } from '../utils/responses';

export const paymentController = {
  initializePayment: async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const result = await paymentService.initializePayment(request.user as any, request.body as any);
      reply.send(result);
    } catch (error) {
      handleServiceError(reply, error);
    }
  },
  handleWebhook: async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const result = await paymentService.handleWebhook(request);
      reply.send(result);
    } catch (error) {
      handleServiceError(reply, error);
    }
  }
};
