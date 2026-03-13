import { FastifyRequest, FastifyReply } from 'fastify';
import { authService } from '../services/auth.service';
import { handleServiceError } from '../utils/responses';

export const authController = {
  signup: async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const result = await authService.signup(request.body as any);
      reply.send(result);
    } catch (error) {
      handleServiceError(reply, error);
    }
  },
  login: async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const result = await authService.login(request.body as any);
      reply.send(result);
    } catch (error) {
      handleServiceError(reply, error);
    }
  }
};
