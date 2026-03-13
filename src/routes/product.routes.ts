import { FastifyInstance } from 'fastify';
import { productController } from '../controllers/product.controller';

export const registerProductRoutes = async (app: FastifyInstance) => {
  app.get('/products', productController.listProducts);
  app.get('/products/:id', productController.getProduct);
};
