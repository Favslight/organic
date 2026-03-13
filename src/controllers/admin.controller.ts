import { FastifyRequest, FastifyReply } from 'fastify';
import { adminService } from '../services/admin.service';
import { handleServiceError } from '../utils/responses';

export const adminController = {
  createProduct: async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const result = await adminService.createProduct(request.body as any, request as any);
      reply.send(result);
    } catch (error) {
      handleServiceError(reply, error);
    }
  },
  listProducts: async (_request: FastifyRequest, reply: FastifyReply) => {
    try {
      const result = await adminService.listProducts();
      reply.send(result);
    } catch (error) {
      handleServiceError(reply, error);
    }
  },
  updateProduct: async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const result = await adminService.updateProduct(Number((request.params as any).id), request.body as any, request as any);
      reply.send(result);
    } catch (error) {
      handleServiceError(reply, error);
    }
  },
  deleteProduct: async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const result = await adminService.deleteProduct(Number((request.params as any).id));
      reply.send(result);
    } catch (error) {
      handleServiceError(reply, error);
    }
  },
  restockProduct: async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const result = await adminService.restockProduct(request.user as any, request.body as any);
      reply.send(result);
    } catch (error) {
      handleServiceError(reply, error);
    }
  },
  createSalesGirl: async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const result = await adminService.createSalesGirl(request.body as any);
      reply.send(result);
    } catch (error) {
      handleServiceError(reply, error);
    }
  },
  getDailySales: async (_request: FastifyRequest, reply: FastifyReply) => {
    try {
      const result = await adminService.getDailySales();
      reply.send(result);
    } catch (error) {
      handleServiceError(reply, error);
    }
  },
  getMonthlyReport: async (_request: FastifyRequest, reply: FastifyReply) => {
    try {
      const result = await adminService.getMonthlyReport();
      reply.send(result);
    } catch (error) {
      handleServiceError(reply, error);
    }
  },
  listUsers: async (_request: FastifyRequest, reply: FastifyReply) => {
    try {
      const result = await adminService.listUsers();
      reply.send(result);
    } catch (error) {
      handleServiceError(reply, error);
    }
  },
  listOrders: async (_request: FastifyRequest, reply: FastifyReply) => {
    try {
      const result = await adminService.listOrders();
      reply.send(result);
    } catch (error) {
      handleServiceError(reply, error);
    }
  },
  listPhysicalSales: async (_request: FastifyRequest, reply: FastifyReply) => {
    try {
      const result = await adminService.listPhysicalSales();
      reply.send(result);
    } catch (error) {
      handleServiceError(reply, error);
    }
  }
};
