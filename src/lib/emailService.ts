import emailjs from '@emailjs/browser';

// EmailJS Configuration
const EMAILJS_PUBLIC_KEY = 'j4s-SEfTkZF_RzDUU';
const EMAILJS_SERVICE_ID = 'service_0e1ywfg';
const EMAILJS_TEMPLATE_ID = 'template_mofpg9o';

// Initialize EmailJS
emailjs.init(EMAILJS_PUBLIC_KEY);

export interface OrderEmailData {
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  shipping_city: string;
  shipping_postal_code: string;
  total_amount: number;
  items: Array<{
    product_name: string;
    quantity: number;
    unit_price: number;
    total_price: number;
  }>;
  order_date: string;
  payment_method: string;
}

/**
 * Send order notification email to admin
 */
export const sendOrderNotificationEmail = async (orderData: OrderEmailData): Promise<boolean> => {
  try {
    console.log('Sending order notification email...', orderData);

    // Format items for email
    const itemsList = orderData.items
      .map(
        (item, index) =>
          `${index + 1}. ${item.product_name}\n   Quantity: ${item.quantity}\n   Unit Price: Rs ${item.unit_price.toFixed(2)}\n   Total: Rs ${item.total_price.toFixed(2)}`
      )
      .join('\n\n');

    // Prepare email parameters
    const templateParams = {
      order_number: orderData.order_number,
      customer_name: orderData.customer_name,
      customer_email: orderData.customer_email,
      customer_phone: orderData.customer_phone,
      shipping_address: orderData.shipping_address,
      shipping_city: orderData.shipping_city,
      shipping_postal_code: orderData.shipping_postal_code,
      total_amount: `Rs ${orderData.total_amount.toFixed(2)}`,
      payment_method: orderData.payment_method,
      order_date: new Date(orderData.order_date).toLocaleString(),
      items_list: itemsList,
      items_count: orderData.items.length,
      to_email: 'admin@autumnleathers.com', // Replace with actual admin email
    };

    // Send email using EmailJS
    const response = await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      templateParams
    );

    console.log('Email sent successfully:', response);
    return true;
  } catch (error) {
    console.error('Failed to send email:', error);
    // Don't throw error - we don't want to fail the order if email fails
    return false;
  }
};

