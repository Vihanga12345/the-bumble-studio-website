import emailjs from '@emailjs/browser';

// EmailJS Configuration
const EMAILJS_PUBLIC_KEY = 'j4s-SEfTkZF_RzDUU';
const EMAILJS_SERVICE_ID = 'service_0e1ywfg';
const EMAILJS_TEMPLATE_ID = 'template_mofpg9o';

const BUSINESS_EMAIL = 'bumblestudioleathers@gmail.com';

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

const buildItemsList = (items: OrderEmailData['items']) =>
  items
    .map(
      (item, index) =>
        `${index + 1}. ${item.product_name}\n   Quantity: ${item.quantity}\n   Unit Price: Rs ${item.unit_price.toFixed(2)}\n   Total: Rs ${item.total_price.toFixed(2)}`
    )
    .join('\n\n');

/**
 * Send order notification email to admin and customer
 */
export const sendOrderNotificationEmail = async (orderData: OrderEmailData): Promise<boolean> => {
  const itemsList = buildItemsList(orderData.items);
  const orderDate = new Date(orderData.order_date).toLocaleString();
  const totalFormatted = `Rs ${orderData.total_amount.toFixed(2)}`;

  const baseParams = {
    from_name: 'Bumble Studio',
    business_name: 'Bumble Studio',
    order_number: orderData.order_number,
    customer_name: orderData.customer_name,
    customer_email: orderData.customer_email,
    customer_phone: orderData.customer_phone,
    shipping_address: orderData.shipping_address,
    shipping_city: orderData.shipping_city,
    shipping_postal_code: orderData.shipping_postal_code,
    total_amount: totalFormatted,
    payment_method: orderData.payment_method,
    order_date: orderDate,
    items_list: itemsList,
    items_count: orderData.items.length,
  };

  let success = true;

  // 1. Notify business
  try {
    await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
      ...baseParams,
      to_email: BUSINESS_EMAIL,
      subject: `New Order Received — #${orderData.order_number}`,
    });
    console.log('Business notification email sent');
  } catch (err) {
    console.error('Failed to send business notification email:', err);
    success = false;
  }

  // 2. Confirm to customer
  try {
    await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
      ...baseParams,
      to_email: orderData.customer_email,
      subject: `Your Bumble Studio Order #${orderData.order_number} is confirmed!`,
    });
    console.log('Customer confirmation email sent');
  } catch (err) {
    console.error('Failed to send customer confirmation email:', err);
    // Not critical — don't mark as failure
  }

  return success;
};
