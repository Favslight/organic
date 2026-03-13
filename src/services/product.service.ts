import { query } from '../db';
import { AppError } from '../utils/errors';

export const productService = {
  listProducts: async () => {
    const result = await query('SELECT * FROM products ORDER BY created_at DESC');
    return result.rows;
  },
  getProduct: async (id: number) => {
    const result = await query('SELECT * FROM products WHERE id = $1', [id]);
    if (!result.rowCount) {
      throw new AppError('Product not found', 404);
    }
    return result.rows[0];
  }
};
