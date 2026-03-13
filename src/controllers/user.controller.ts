import { FastifyRequest, FastifyReply } from 'fastify';
import { userService } from '../services/user.service';
import { handleServiceError } from '../utils/responses';

export const userController = {
  getProfile: async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const result = await userService.getProfile(request.user as any);
      reply.send(result);
    } catch (error) {
      handleServiceError(reply, error);
    }
  },
  updateProfile: async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const result = await userService.updateProfile(request.user as any, request.body as any);
      reply.send(result);
    } catch (error) {
      handleServiceError(reply, error);
    }
  },
  forgotPassword: async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const result = await userService.forgotPassword(request.body as any);
      reply.send(result);
    } catch (error) {
      handleServiceError(reply, error);
    }
  },
  changePassword: async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const result = await userService.changePassword(request.user as any, request.body as any);
      reply.send(result);
    } catch (error) {
      handleServiceError(reply, error);
    }
  },
  deleteAccount: async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const result = await userService.deleteAccount(request.user as any);
      reply.send(result);
    } catch (error) {
      handleServiceError(reply, error);
    }
  }
};
