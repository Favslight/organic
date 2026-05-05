import { withTransaction } from '../db';
import { AppError } from '../utils/errors';
import { PhysicalSaleItemInput } from '../types';

export const salesService = {
  createPhysicalSale: async (user: { id: number }, payload: { items: PhysicalSaleItemInput[] }) => {
    console.log('Physical sale request payload:', JSON.stringify(payload, null, 2));
    console.log('User info:', JSON.stringify(user, null, 2));

    if (!payload || typeof payload !== 'object') {
      throw new AppError(`Invalid request body: expected object with "items" array, received ${typeof payload}`, 400);
    }

    if (!Array.isArray(payload.items)) {
      throw new AppError(`Invalid request body: "items" must be an array. Received items: ${JSON.stringify(payload.items)}. Full payload: ${JSON.stringify(payload)}`, 400);
    }

    if (!payload.items.length) {
      throw new AppError('Items array is empty. Please add at least one product to the sale.', 400);
    }

    for (let i = 0; i < payload.items.length; i++) {
      const item = payload.items[i];
      if (!item || typeof item !== 'object') {
        throw new AppError(`Item at index ${i} is not a valid object`, 400);
      }
      if (typeof item.product_id !== 'number' || item.product_id <= 0) {
        throw new AppError(`Item at index ${i}: product_id must be a positive number, got ${item.product_id}`, 400);
      }
      if (typeof item.quantity !== 'number' || item.quantity <= 0) {
        throw new AppError(`Item at index ${i}: quantity must be a positive number, got ${item.quantity}`, 400);
      }
      if (typeof item.price !== 'number' || item.price < 0) {
        throw new AppError(`Item at index ${i}: price must be a non-negative number, got ${item.price}`, 400);
      }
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
