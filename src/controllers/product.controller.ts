import { FastifyRequest, FastifyReply } from 'fastify';
import { productService } from '../services/product.service';
import { handleServiceError } from '../utils/responses';

export const productController = {
  listProducts: async (_request: FastifyRequest, reply: FastifyReply) => {
    try {
      const result = await productService.listProducts();
      reply.send(result);
    } catch (error) {
      handleServiceError(reply, error);
    }
  },
  getProduct: async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const result = await productService.getProduct(Number((request.params as any).id));
      reply.send(result);
    } catch (error) {
      handleServiceError(reply, error);
    }
  }
};
