import { FastifyInstance } from 'fastify';
import { adminController } from '../controllers/admin.controller';

export const registerAdminRoutes = async (app: FastifyInstance) => {
  app.post('/admin/products', { preHandler: [app.authenticate, app.requireAdmin] }, adminController.createProduct);
  app.get('/admin/products', { preHandler: [app.authenticate, app.requireAdmin] }, adminController.listProducts);
  app.put('/admin/products/:id', { preHandler: [app.authenticate, app.requireAdmin] }, adminController.updateProduct);
  app.delete('/admin/products/:id', { preHandler: [app.authenticate, app.requireAdmin] }, adminController.deleteProduct);

  app.post('/admin/restock', { preHandler: [app.authenticate, app.requireAdmin] }, adminController.restockProduct);
  app.post('/admin/create-sales-girl', { preHandler: [app.authenticate, app.requireAdmin] }, adminController.createSalesGirl);

  app.get('/admin/sales/daily', { preHandler: [app.authenticate, app.requireAdmin] }, adminController.getDailySales);
  app.get('/admin/reports/monthly', { preHandler: [app.authenticate, app.requireAdmin] }, adminController.getMonthlyReport);

  app.get('/admin/users', { preHandler: [app.authenticate, app.requireAdmin] }, adminController.listUsers);
  app.get('/admin/orders', { preHandler: [app.authenticate, app.requireAdmin] }, adminController.listOrders);
  app.get('/admin/physical-sales', { preHandler: [app.authenticate, app.requireAdmin] }, adminController.listPhysicalSales);
};
