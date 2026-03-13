import { withTransaction } from '../db';
import { AppError } from '../utils/errors';
import { PhysicalSaleItemInput } from '../types';

export const salesService = {
  createPhysicalSale: async (user: { id: number }, payload: { items: PhysicalSaleItemInput[] }) => {
    if (!payload.items?.length) {
      throw new AppError('Items are required', 400);
    }

    return withTransaction(async (client) => {
      const saleResult = await client.query('INSERT INTO physical_sales (sales_girl_id) VALUES ($1) RETURNING id, created_at', [user.id]);
      const saleId = saleResult.rows[0].id;
      const itemsResult = [] as any[];

      for (const item of payload.items) {
        const product = await client.query('SELECT id, stock_quantity FROM products WHERE id = $1 FOR UPDATE', [item.product_id]);
        if (!product.rowCount) {
          throw new AppError('Product not found', 404);
        }
        if (product.rows[0].stock_quantity < item.quantity) {
          throw new AppError('Insufficient stock', 400);
        }
        const total = item.quantity * item.price;
        const saleItem = await client.query(
          'INSERT INTO physical_sale_items (sale_id, product_id, quantity, price, total) VALUES ($1, $2, $3, $4, $5) RETURNING *',
          [saleId, item.product_id, item.quantity, item.price, total]
        );
        await client.query('UPDATE products SET stock_quantity = stock_quantity - $1 WHERE id = $2', [item.quantity, item.product_id]);
        itemsResult.push(saleItem.rows[0]);
      }

      return { sale_id: saleId, items: itemsResult };
    });
  }
};
