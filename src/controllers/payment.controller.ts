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
  verifyPayment: async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { orderId } = request.params as { orderId: string };
      const adminUser = request.user as { id: number };
      const result = await paymentService.verifyPayment(Number(orderId), adminUser.id);
      reply.send(result);
    } catch (error) {
      handleServiceError(reply, error);
    }
  },
  rejectPayment: async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { orderId } = request.params as { orderId: string };
      const adminUser = request.user as { id: number };
      const { reason } = request.body as { reason?: string };
      const result = await paymentService.rejectPayment(Number(orderId), adminUser.id, reason);
      reply.send(result);
    } catch (error) {
      handleServiceError(reply, error);
    }
  }
};
