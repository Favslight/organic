import { FastifyRequest } from 'fastify';
import { PoolClient } from 'pg';
import { withTransaction, query } from '../db';
import { AppError } from '../utils/errors';
import { cloudinary } from '../config/cloudinary';

const ensureProductStock = async (client: PoolClient, productId: number, quantity: number) => {
  const product = await client.query('SELECT id, stock_quantity FROM products WHERE id = $1 FOR UPDATE', [productId]);
  if (!product.rowCount) {
    throw new AppError('Product not found', 404);
  }
  if (product.rows[0].stock_quantity < quantity) {
    throw new AppError('Insufficient stock', 400);
  }
  return product.rows[0].stock_quantity as number;
};

export const adminService = {
  createProduct: async (payload: { name: string; description?: string; price: number; stock_quantity: number; image_url?: string; image_public_id?: string }) => {
    const result = await query(
      'INSERT INTO products (name, description, price, stock_quantity, image_url, image_public_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [payload.name, payload.description, payload.price, payload.stock_quantity, payload.image_url || null, payload.image_public_id || null]
    );
    return result.rows[0];
  },
  listProducts: async () => {
    const result = await query('SELECT * FROM products ORDER BY created_at DESC');
    return result.rows;
  },
  updateProduct: async (id: number, payload: { name?: string; description?: string; price?: number; stock_quantity?: number; image_url?: string; image_public_id?: string }) => {
    const result = await query(
      'UPDATE products SET name = COALESCE($1, name), description = COALESCE($2, description), price = COALESCE($3, price), stock_quantity = COALESCE($4, stock_quantity), image_url = COALESCE($5, image_url), image_public_id = COALESCE($6, image_public_id) WHERE id = $7 RETURNING *',
      [payload.name ?? null, payload.description ?? null, payload.price ?? null, payload.stock_quantity ?? null, payload.image_url ?? null, payload.image_public_id ?? null, id]
    );
    if (!result.rowCount) {
      throw new AppError('Product not found', 404);
    }
    return result.rows[0];
  },
  deleteProduct: async (id: number) => {
    const result = await query('DELETE FROM products WHERE id = $1 RETURNING id', [id]);
    if (!result.rowCount) {
      throw new AppError('Product not found', 404);
    }
    return { message: 'Product deleted' };
  },
  restockProduct: async (user: any, payload: { product_id: number; quantity_added: number }) => {
    return withTransaction(async (client) => {
      const product = await client.query('SELECT id, stock_quantity FROM products WHERE id = $1 FOR UPDATE', [payload.product_id]);
      if (!product.rowCount) {
        throw new AppError('Product not found', 404);
      }
      const previousStock = product.rows[0].stock_quantity as number;
      const newStock = previousStock + payload.quantity_added;
      await client.query('UPDATE products SET stock_quantity = $1 WHERE id = $2', [newStock, payload.product_id]);
      await client.query(
        'INSERT INTO restocks (admin_id, product_id, quantity_added, previous_stock, new_stock) VALUES ($1, $2, $3, $4, $5)',
        [user.id, payload.product_id, payload.quantity_added, previousStock, newStock]
      );
      return { product_id: payload.product_id, previous_stock: previousStock, new_stock: newStock };
    });
  },
  createSalesGirl: async (payload: { fullname: string; email: string; phone: string; password: string }) => {
    const existing = await query('SELECT id FROM users WHERE email = $1', [payload.email]);
    if (existing.rowCount) {
      throw new AppError('Email already in use', 400);
    }
    const { hashPassword } = await import('../utils/passwords');
    const hashed = await hashPassword(payload.password);
    const result = await query(
      'INSERT INTO users (fullname, email, phone, password, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, fullname, email, phone, role, created_at',
      [payload.fullname, payload.email, payload.phone, hashed, 'sales_girl']
    );
    return result.rows[0];
  },
  getDailySales: async () => {
    const result = await query(
      `SELECT CURRENT_DATE as date,
        COALESCE((SELECT SUM(total) FROM physical_sale_items psi JOIN physical_sales ps ON ps.id = psi.sale_id WHERE ps.created_at::date = CURRENT_DATE), 0) AS physical_sales,
        COALESCE((SELECT SUM(total_amount) FROM orders WHERE payment_status = 'paid' AND created_at::date = CURRENT_DATE), 0) AS online_sales`,
      []
    );
    return result.rows[0];
  },
  getMonthlyReport: async () => {
    const result = await query(
      `SELECT DATE_TRUNC('month', NOW())::date as month,
        COALESCE((SELECT SUM(total) FROM physical_sale_items psi JOIN physical_sales ps ON ps.id = psi.sale_id WHERE DATE_TRUNC('month', ps.created_at) = DATE_TRUNC('month', NOW())), 0) AS total_physical_sales,
        COALESCE((SELECT SUM(total_amount) FROM orders WHERE payment_status = 'paid' AND DATE_TRUNC('month', created_at) = DATE_TRUNC('month', NOW())), 0) AS total_online_sales,
        COALESCE((SELECT SUM(quantity_added) FROM restocks WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', NOW())), 0) AS total_restocks,
        COALESCE((SELECT SUM(total_amount) FROM orders WHERE payment_status = 'paid' AND DATE_TRUNC('month', created_at) = DATE_TRUNC('month', NOW())), 0) +
        COALESCE((SELECT SUM(total) FROM physical_sale_items psi JOIN physical_sales ps ON ps.id = psi.sale_id WHERE DATE_TRUNC('month', ps.created_at) = DATE_TRUNC('month', NOW())), 0) AS total_revenue`,
      []
    );
    return result.rows[0];
  },
  listUsers: async () => {
    const result = await query('SELECT id, fullname, email, phone, role, created_at FROM users ORDER BY created_at DESC');
    return result.rows;
  },
  listOrders: async () => {
    const ordersResult = await query(`
      SELECT o.id, o.total_amount, o.payment_reference, o.payment_status, o.verified_by, o.verified_at, o.created_at,
        u.id as user_id, u.fullname as customer_name, u.email as customer_email, u.phone as customer_phone,
        verifier.fullname as verified_by_name
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      LEFT JOIN users verifier ON o.verified_by = verifier.id
      ORDER BY o.created_at DESC
    `);
    
    const orders = ordersResult.rows;
    
    for (const order of orders) {
      const itemsResult = await query(`
        SELECT oi.id, oi.product_id, oi.quantity, oi.price, p.name as product_name
        FROM order_items oi
        LEFT JOIN products p ON oi.product_id = p.id
        WHERE oi.order_id = $1
      `, [order.id]);
      order.items = itemsResult.rows;
    }
    
    return orders;
  },
  listPhysicalSales: async () => {
    const salesResult = await query(`
      SELECT ps.id, ps.sales_girl_id, ps.created_at,
        u.fullname as sales_girl_name
      FROM physical_sales ps
      LEFT JOIN users u ON ps.sales_girl_id = u.id
      ORDER BY ps.created_at DESC
    `);

    const sales = salesResult.rows;

    for (const sale of sales) {
      const itemsResult = await query(`
        SELECT psi.id, psi.product_id, psi.quantity, psi.price, psi.total,
          p.name as product_name
        FROM physical_sale_items psi
        LEFT JOIN products p ON psi.product_id = p.id
        WHERE psi.sale_id = $1
      `, [sale.id]);
      sale.items = itemsResult.rows;
      sale.total = itemsResult.rows.reduce((sum: number, item: any) => sum + Number(item.total || 0), 0);
    }

    return sales;
  },
  ensureProductStock
};
