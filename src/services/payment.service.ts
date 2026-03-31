import { FastifyRequest } from 'fastify';
import { env } from '../config/env';
import { query, withTransaction } from '../db';
import { AppError } from '../utils/errors';
import { emailService } from './email.service';

export const paymentService = {
  initializePayment: async (user: { id: number; email: string }, payload: { items: { product_id: number; quantity: number; price: number }[] }) => {
    if (!payload.items?.length) {
      throw new AppError('Items are required', 400);
    }

    return withTransaction(async (client) => {
      let totalAmount = 0;
      for (const item of payload.items) {
        const product = await client.query('SELECT id, stock_quantity FROM products WHERE id = $1 FOR UPDATE', [item.product_id]);
        if (!product.rowCount) {
          throw new AppError('Product not found', 404);
        }
        if (product.rows[0].stock_quantity < item.quantity) {
          throw new AppError('Insufficient stock', 400);
        }
        totalAmount += item.quantity * item.price;
      }

      const orderResult = await client.query(
        'INSERT INTO orders (user_id, total_amount, payment_status) VALUES ($1, $2, $3) RETURNING id, total_amount, created_at',
        [user.id, totalAmount, 'pending']
      );
      const orderId = orderResult.rows[0].id;
      const createdAt = orderResult.rows[0].created_at;

      for (const item of payload.items) {
        await client.query(
          'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($1, $2, $3, $4)',
          [orderId, item.product_id, item.quantity, item.price]
        );
      }

      const paymentReference = `ORDER-${orderId}-${new Date(createdAt).getTime()}`;
      await client.query('UPDATE orders SET payment_reference = $1 WHERE id = $2', [paymentReference, orderId]);

      const invoice = {
        order_id: orderId,
        reference: paymentReference,
        total_amount: totalAmount,
        created_at: createdAt,
        bank_details: {
          account_number: env.bankAccount.number,
          account_name: env.bankAccount.name,
          bank_name: env.bankAccount.bank
        },
        payment_instructions: `Please transfer ₦${totalAmount.toLocaleString()} to the account below. Use "${paymentReference}" as the description/narration.`
      };

      const userResult = await client.query('SELECT email, fullname FROM users WHERE id = $1', [user.id]);
      const userInfo = userResult.rows[0];

      await emailService.sendPaymentInstructions({
        email: userInfo.email,
        name: userInfo.fullname,
        invoice
      });

      return invoice;
    });
  },

  verifyPayment: async (orderId: number, adminUserId: number) => {
    return withTransaction(async (client) => {
      const orderResult = await client.query(
        'SELECT id, user_id, total_amount, payment_status, payment_reference FROM orders WHERE id = $1 FOR UPDATE',
        [orderId]
      );
      
      if (!orderResult.rowCount) {
        throw new AppError('Order not found', 404);
      }
      
      const order = orderResult.rows[0];
      
      if (order.payment_status === 'paid') {
        throw new AppError('Payment already verified', 400);
      }

      await client.query('UPDATE orders SET payment_status = $1, verified_by = $2, verified_at = NOW() WHERE id = $3', 
        ['paid', adminUserId, orderId]
      );

      const items = await client.query('SELECT product_id, quantity, price FROM order_items WHERE order_id = $1', [orderId]);
      for (const item of items.rows) {
        await client.query('UPDATE products SET stock_quantity = stock_quantity - $1 WHERE id = $2', [item.quantity, item.product_id]);
      }

      const userResult = await client.query('SELECT email, fullname FROM users WHERE id = $1', [order.user_id]);
      const user = userResult.rows[0];

      await emailService.sendPaymentReceipt({
        email: user.email,
        name: user.fullname,
        orderId: orderId,
        items: items.rows,
        total: order.total_amount
      });

      return { message: 'Payment verified successfully', order_id: orderId };
    });
  },

  rejectPayment: async (orderId: number, adminUserId: number, reason?: string) => {
    return withTransaction(async (client) => {
      const orderResult = await client.query(
        'SELECT id, user_id, total_amount, payment_status, payment_reference FROM orders WHERE id = $1 FOR UPDATE',
        [orderId]
      );
      
      if (!orderResult.rowCount) {
        throw new AppError('Order not found', 404);
      }
      
      const order = orderResult.rows[0];
      
      if (order.payment_status === 'paid') {
        throw new AppError('Cannot reject already verified payment', 400);
      }
      
      if (order.payment_status === 'rejected') {
        throw new AppError('Payment already rejected', 400);
      }

      await client.query(
        'UPDATE orders SET payment_status = $1, verified_by = $2, verified_at = NOW() WHERE id = $3', 
        ['rejected', adminUserId, orderId]
      );

      const userResult = await client.query('SELECT email, fullname FROM users WHERE id = $1', [order.user_id]);
      const user = userResult.rows[0];

      await emailService.sendPaymentRejection({
        email: user.email,
        name: user.fullname,
        orderId: orderId,
        reference: order.payment_reference,
        reason: reason || 'Payment not received or invalid'
      });

      return { message: 'Payment rejected successfully', order_id: orderId };
    });
  }
};
