import { Resend } from 'resend';
import { env } from '../config/env';

const resend = new Resend(env.resendApiKey);

export const emailService = {
  sendPaymentReceipt: async (payload: { email: string; name: string; orderId: number; items: { product_id: number; quantity: number; price: number }[]; total: number }) => {
    const lines = payload.items
      .map((item) => `Product ${item.product_id} x ${item.quantity} @ ${item.price}`)
      .join('<br/>');

    await resend.emails.send({
      from: 'Organic Store <no-reply@organicstore.com>',
      to: [payload.email],
      subject: `Order #${payload.orderId} payment received`,
      html: `Hello ${payload.name || 'Customer'},<br/><br/>Your payment has been received.<br/><br/>Order ID: ${payload.orderId}<br/>Items:<br/>${lines}<br/><br/>Total: ${payload.total}<br/><br/>Thank you for shopping with us.`
    });
  }
};
