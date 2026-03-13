import { FastifyRequest } from 'fastify';
import { env } from '../config/env';
import { query, withTransaction } from '../db';
import { AppError } from '../utils/errors';
import { emailService } from './email.service';
import crypto from 'crypto';
import axios from 'axios';
import { appConfig } from '../config/app';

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
        'INSERT INTO orders (user_id, total_amount, payment_status) VALUES ($1, $2, $3) RETURNING id, total_amount',
        [user.id, totalAmount, 'pending']
      );
      const orderId = orderResult.rows[0].id;

      for (const item of payload.items) {
        await client.query(
          'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($1, $2, $3, $4)',
          [orderId, item.product_id, item.quantity, item.price]
        );
      }

      const response = await axios.post(
        `${appConfig.paystackBaseUrl}/transaction/initialize`,
        {
          email: user.email,
          amount: totalAmount * 100,
          reference: `order_${orderId}_${Date.now()}`,
          metadata: { order_id: orderId }
        },
        {
          headers: {
            Authorization: `Bearer ${env.paystackSecretKey}`
          }
        }
      );

      const paymentReference = response.data.data.reference as string;
      await client.query('UPDATE orders SET payment_reference = $1 WHERE id = $2', [paymentReference, orderId]);

      return { authorization_url: response.data.data.authorization_url, reference: paymentReference, order_id: orderId };
    });
  },
  handleWebhook: async (request: FastifyRequest) => {
    const signature = request.headers['x-paystack-signature'] as string | undefined;
    const rawBody = (request as any).rawBody as string | undefined;
    if (!signature || !rawBody) {
      throw new AppError('Invalid webhook payload', 400);
    }

    const computed = crypto
      .createHmac('sha512', env.paystackSecretKey)
      .update(rawBody)
      .digest('hex');
    if (computed !== signature) {
      throw new AppError('Invalid webhook signature', 401);
    }

    const event = JSON.parse(rawBody);
    if (event.event !== 'charge.success') {
      return { message: 'Event ignored' };
    }

    const orderId = event.data?.metadata?.order_id;
    if (!orderId) {
      throw new AppError('Missing order id', 400);
    }

    return withTransaction(async (client) => {
      const orderResult = await client.query('SELECT id, user_id, total_amount, payment_status FROM orders WHERE id = $1 FOR UPDATE', [orderId]);
      if (!orderResult.rowCount) {
        throw new AppError('Order not found', 404);
      }
      const order = orderResult.rows[0];
      if (order.payment_status === 'paid') {
        return { message: 'Already processed' };
      }

      await client.query('UPDATE orders SET payment_status = $1 WHERE id = $2', ['paid', orderId]);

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

      return { message: 'Payment processed' };
    });
  }
};
