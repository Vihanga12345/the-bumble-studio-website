// Test Email Function - For debugging EmailJS integration
import emailjs from '@emailjs/browser';

const EMAILJS_PUBLIC_KEY = 'j4s-SEfTkZF_RzDUU';
const EMAILJS_SERVICE_ID = 'service_0e1ywfg';
const EMAILJS_TEMPLATE_ID = 'template_mofpg9o';

// Initialize EmailJS
emailjs.init(EMAILJS_PUBLIC_KEY);

/**
 * Test email sending with sample data
 * Open browser console and run: testEmailSend()
 */
export const testEmailSend = async () => {
  try {
    console.log('🧪 Testing EmailJS configuration...');
    console.log('Service ID:', EMAILJS_SERVICE_ID);
    console.log('Template ID:', EMAILJS_TEMPLATE_ID);
    console.log('Public Key:', EMAILJS_PUBLIC_KEY);

    const testParams = {
      order_number: 'TEST-12345',
      customer_name: 'Test Customer',
      customer_email: 'customer@test.com',
      customer_phone: '+1234567890',
      shipping_address: '123 Test Street',
      shipping_city: 'Test City',
      shipping_postal_code: '12345',
      total_amount: 'Rs 99.99',
      payment_method: 'Cash on Delivery',
      order_date: new Date().toLocaleString(),
      items_list: '1. Test Product\n   Quantity: 2\n   Unit Price: Rs 49.99\n   Total: Rs 99.98',
      items_count: 1,
      to_email: 'admin@autumnleathers.com',
    };

    console.log('📧 Sending test email with params:', testParams);

    const response = await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      testParams
    );

    console.log('✅ Email sent successfully!', response);
    console.log('Status:', response.status);
    console.log('Text:', response.text);
    
    alert('✅ Test email sent successfully! Check your inbox and the console for details.');
    return response;
  } catch (error: any) {
    console.error('❌ Failed to send test email:', error);
    console.error('Error details:', {
      message: error.message,
      text: error.text,
      status: error.status
    });
    
    alert(`❌ Email failed: ${error.text || error.message}\n\nCheck console for details.`);
    throw error;
  }
};

// Make it available globally for testing in console
if (typeof window !== 'undefined') {
  (window as any).testEmailSend = testEmailSend;
  console.log('🔧 Email test function loaded. Run "testEmailSend()" in console to test email sending.');
}

