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
  },

  sendPaymentInstructions: async (payload: { 
    email: string; 
    name: string; 
    invoice: {
      order_id: number;
      reference: string;
      total_amount: number;
      created_at: string;
      bank_details: {
        account_number: string;
        account_name: string;
        bank_name: string;
      };
      payment_instructions: string;
    }
  }) => {
    const { invoice } = payload;
    const formattedDate = new Date(invoice.created_at).toLocaleDateString();
    
    await resend.emails.send({
      from: 'Organic Store <no-reply@organicstore.com>',
      to: [payload.email],
      subject: `Invoice #${invoice.reference} - Bank Transfer Instructions`,
      html: `Hello ${payload.name || 'Customer'},<br/><br/>
        Thank you for your order. Please complete your payment using the bank transfer details below:<br/><br/>
        <strong>INVOICE DETAILS</strong><br/>
        Order ID: ${invoice.order_id}<br/>
        Reference: ${invoice.reference}<br/>
        Date: ${formattedDate}<br/>
        Amount: ₦${invoice.total_amount.toLocaleString()}<br/><br/>
        <strong>BANK TRANSFER DETAILS</strong><br/>
        Bank Name: ${invoice.bank_details.bank_name}<br/>
        Account Number: ${invoice.bank_details.account_number}<br/>
        Account Name: ${invoice.bank_details.account_name}<br/><br/>
        <strong>IMPORTANT:</strong> Please use <strong>"${invoice.reference}"</strong> as the description/narration when making the transfer.<br/><br/>
        Once payment is made, your order will be processed. You will receive a confirmation email once your payment is verified.<br/><br/>
        Thank you for shopping with us.`
    });
  },

  sendPaymentRejection: async (payload: { 
    email: string; 
    name: string; 
    orderId: number;
    reference: string;
    reason: string;
  }) => {
    await resend.emails.send({
      from: 'Organic Store <no-reply@organicstore.com>',
      to: [payload.email],
      subject: `Order #${payload.orderId} - Payment Rejected`,
      html: `Hello ${payload.name || 'Customer'},<br/><br/>
        We regret to inform you that your payment for <strong>Order #${payload.orderId}</strong> has been rejected.<br/><br/>
        <strong>Reference:</strong> ${payload.reference}<br/>
        <strong>Reason:</strong> ${payload.reason}<br/><br/>
        If you believe this is an error or have questions, please contact our support team.<br/><br/>
        Thank you for your understanding.`
    });
  }
};
