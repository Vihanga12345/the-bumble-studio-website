import { supabase } from '@/integrations/supabase/client';
import { sendOrderNotificationEmail } from './emailService';

const BUSINESS_ID = '550e8400-e29b-41d4-a716-446655440000';
const SHIPPING_FEE = 500;
const ALLOWED_PAYMENT_SLIP_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
const MAX_PAYMENT_SLIP_SIZE_BYTES = 10 * 1024 * 1024;

export interface OrderItem {
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  variant_id?: string | null;
  selected_hide_id?: string | null;
  selected_hide_cost_per_product?: number;
}

export interface CreateOrderData {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  shipping_city: string;
  shipping_postal_code: string;
  payment_method: string;
  items: OrderItem[];
  total_amount: number;
  advance_payment_amount: number;
  payment_slip_url: string;
  payment_slip_name: string;
  delivery_instructions?: string;
  additional_costs?: number;
  engravings?: Array<{
    text: string;
    amount: number;
  }>;
}

export interface Order {
  id: string;
  order_number: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  shipping_city: string;
  shipping_postal_code: string;
  total_amount: number;
  advance_payment_amount?: number | null;
  payment_slip_url?: string | null;
  payment_slip_name?: string | null;
  status: string;
  payment_method: string;
  delivery_instructions: string | null;
  created_at: string;
  updated_at: string;
}

const generateUniqueOrderNumber = async (): Promise<string> => {
  let attempts = 0;
  while (attempts < 10) {
    const candidate = `${Math.floor(10000000 + Math.random() * 90000000)}`;
    const { count, error } = await supabase
      .from('sales_orders')
      .select('id', { count: 'exact', head: true })
      .eq('order_number', candidate)
      .eq('business_id', BUSINESS_ID);

    if (!error && (count || 0) === 0) {
      return candidate;
    }
    attempts += 1;
  }
  throw new Error('Failed to generate a unique order number');
};

export interface OrderImage {
  id: string;
  order_id: string;
  image_url: string;
  sort_order: number;
  created_at: string;
}

export const uploadPaymentSlip = async (file: File, orderNumberSeed: string): Promise<{ url: string; fileName: string }> => {
  if (!file) {
    throw new Error('Payment slip file is required');
  }
  if (file.size > MAX_PAYMENT_SLIP_SIZE_BYTES) {
    throw new Error('Payment slip must be 10MB or smaller');
  }
  if (!ALLOWED_PAYMENT_SLIP_TYPES.includes(file.type)) {
    throw new Error('Payment slip must be JPG, PNG, WEBP, or PDF');
  }

  const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const extension = sanitizedName.includes('.') ? sanitizedName.split('.').pop() : 'bin';
  const objectPath = `website-orders/${orderNumberSeed}-${Date.now()}.${extension}`;

  const { data, error } = await supabase.storage
    .from('payment-slips')
    .upload(objectPath, file, {
      cacheControl: '3600',
      upsert: false
    });

  if (error) {
    console.error('Payment slip upload failed:', error);
    throw new Error(`Failed to upload payment slip: ${error.message}`);
  }

  const { data: publicData } = supabase.storage.from('payment-slips').getPublicUrl(data.path);
  return {
    url: publicData.publicUrl,
    fileName: file.name
  };
};

/**
 * Create a new order from the website
 */
export const createOrder = async (orderData: CreateOrderData): Promise<Order> => {
  try {
    console.log('Creating website order...', orderData);
    if (!orderData.customer_email?.trim()) {
      throw new Error('Customer email is required');
    }
    if (!orderData.items || orderData.items.length === 0) {
      throw new Error('Order must include at least one item');
    }

    const productIds = Array.from(new Set(orderData.items.map((item) => item.product_id).filter(Boolean)));
    const { data: productRows, error: productError } = await (supabase as any)
      .from('inventory_items')
      .select('id, name, is_active, current_stock, selling_price, sale_price')
      .in('id', productIds);

    if (productError) {
      throw new Error(`Failed to validate products: ${productError.message}`);
    }

    const productMap = new Map<string, any>((productRows || []).map((product: any) => [product.id, product]));
    const validatedItems = orderData.items.map((item) => {
      const product = productMap.get(item.product_id);
      if (!product || !product.is_active) {
        throw new Error(`Selected product is not available: ${item.product_name}`);
      }
      if (!Number.isFinite(item.quantity) || item.quantity <= 0) {
        throw new Error(`Invalid quantity for ${product.name}`);
      }

      const authoritativeUnitPrice = Number(product.sale_price ?? product.selling_price ?? 0);
      return {
        ...item,
        product_name: product.name,
        unit_price: authoritativeUnitPrice,
        total_price: authoritativeUnitPrice * item.quantity
      };
    });

    // Aggregate quantities per product in case of duplicate lines
    const qtyByProduct = new Map<string, number>();
    validatedItems.forEach((item) => {
      qtyByProduct.set(item.product_id, (qtyByProduct.get(item.product_id) || 0) + item.quantity);
    });

    const hideIds = Array.from(new Set(validatedItems.map((item) => item.selected_hide_id).filter(Boolean)));
    let hideCostMap = new Map<string, number>();
    if (hideIds.length > 0) {
      const { data: hideRows, error: hideError } = await (supabase as any)
        .from('hides')
        .select('id, cost_per_product')
        .in('id', hideIds);
      if (hideError) {
        throw new Error(`Failed to validate hides: ${hideError.message}`);
      }
      hideCostMap = new Map((hideRows || []).map((hide: any) => [hide.id, Number(hide.cost_per_product || 0)]));
    }

    // Calculate totals from validated authoritative prices
    const subtotal = validatedItems.reduce((sum, item) => sum + item.total_price, 0);
    const engravingTotal = (orderData.engravings || []).reduce((sum, line) => sum + (Number(line.amount) || 0), 0);
    const totalAmount = subtotal + (subtotal > 0 ? SHIPPING_FEE : 0) + engravingTotal;
    const requestedAdvance = Number(orderData.advance_payment_amount);
    const advancePaymentAmount = Number.isFinite(requestedAdvance) && requestedAdvance > 0
      ? Math.min(requestedAdvance, totalAmount)
      : totalAmount * 0.5;
    
    // Generate a unique 8-digit order number
    const orderNumber = await generateUniqueOrderNumber();

    // Insert the sales order
    const { data: salesOrder, error: orderError } = await supabase
      .from('sales_orders')
      .insert({
        business_id: BUSINESS_ID,
        order_number: orderNumber,
        customer_name: orderData.customer_name,
        customer_email: orderData.customer_email,
        customer_phone: orderData.customer_phone,
        customer_telephone: orderData.customer_phone,
        shipping_address: orderData.shipping_address,
        shipping_city: orderData.shipping_city,
        shipping_postal_code: orderData.shipping_postal_code,
        delivery_cost: subtotal > 0 ? SHIPPING_FEE : 0,
        total_amount: totalAmount,
        advance_payment_percentage: 50,
        advance_payment_amount: advancePaymentAmount,
        remaining_balance: totalAmount - advancePaymentAmount,
        payment_method: orderData.payment_method,
        payment_slip_url: orderData.payment_slip_url,
        payment_slip_name: orderData.payment_slip_name,
        status: 'pending',
        order_source: 'website',
        delivery_instructions: orderData.delivery_instructions || null,
        additional_costs: engravingTotal,
        notes: `Website order from ${orderData.customer_name}`,
        order_date: new Date().toISOString()
      })
      .select()
      .single();

    if (orderError || !salesOrder) {
      console.error('Failed to create sales order:', orderError);
      throw new Error('Failed to create order: ' + (orderError?.message || 'Unknown error'));
    }

    console.log('Sales order created:', salesOrder);

    // Insert order items
    const buildPayload = (column: 'item_id' | 'inventory_item_id' | 'product_id', includeVariant: boolean) =>
      validatedItems.map((item) => ({
        sales_order_id: salesOrder.id,
        [column]: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total_price: item.total_price,
        discount: 0,
        ...(includeVariant ? { variant_item_id: item.variant_id || null } : {})
      }));

    const insertWithColumn = async (column: 'item_id' | 'inventory_item_id' | 'product_id') => {
      const withVariant = await supabase.from('sales_order_items').insert(buildPayload(column, true));
      if (!withVariant.error) return withVariant;
      if (withVariant.error.message.includes('variant_item_id')) {
        return supabase.from('sales_order_items').insert(buildPayload(column, false));
      }
      return withVariant;
    };

    let itemsError = (await insertWithColumn('item_id')).error;

    if (itemsError) {
      itemsError = (await insertWithColumn('inventory_item_id')).error;
    }

    if (itemsError) {
      itemsError = (await insertWithColumn('product_id')).error;
    }

    if (itemsError) {
      console.error('Failed to create order items:', itemsError);
      await supabase.from('sales_orders').delete().eq('id', salesOrder.id);
      throw new Error('Failed to create order items: ' + itemsError.message);
    }

    // Decrease stock immediately when a website sale is placed
    for (const [productId, qty] of qtyByProduct.entries()) {
      const product = productMap.get(productId);
      const previousStock = Number(product?.current_stock ?? 0);
      const nextStock = Math.max(0, previousStock - qty);
      const { error: stockError } = await (supabase as any)
        .from('inventory_items')
        .update({ current_stock: nextStock, updated_at: new Date().toISOString() })
        .eq('id', productId)
        .eq('business_id', BUSINESS_ID);

      if (stockError) {
        console.error('Failed to decrease stock for product', productId, stockError);
      } else {
        productMap.set(productId, { ...product, current_stock: nextStock });
      }
    }

    const hideLinks = validatedItems
      .filter((item) => item.selected_hide_id)
      .map((item) => ({
        sales_order_id: salesOrder.id,
        hide_id: item.selected_hide_id,
        product_id: item.product_id,
        quantity: item.quantity,
        man_hours: 0,
        unit_cost_per_product: hideCostMap.get(item.selected_hide_id as string) || 0,
        line_total: item.quantity * (hideCostMap.get(item.selected_hide_id as string) || 0),
        notes: 'Selected by website customer'
      }));

    if (hideLinks.length > 0) {
      const { error: hideLinkError } = await (supabase as any)
        .from('sales_order_hides')
        .insert(hideLinks);
      if (hideLinkError) {
        console.error('Failed to create hide links for order:', hideLinkError);
      }
    }

    const engravingLines = (orderData.engravings || [])
      .filter((line) => line.text?.trim() && Number(line.amount) > 0)
      .map((line) => ({
        sales_order_id: salesOrder.id,
        item_type: 'CUSTOM',
        inventory_item_id: null,
        description: line.text.trim(),
        quantity: 1,
        unit_cost: Number(line.amount) || 0,
        line_total: Number(line.amount) || 0
      }));

    if (engravingLines.length > 0) {
      const { error: engravingCostError } = await (supabase as any)
        .from('sales_order_cost_lines')
        .insert(engravingLines);
      if (engravingCostError) {
        console.error('Failed to persist engraving lines:', engravingCostError);
      }
    }

    console.log('Order created successfully:', salesOrder.id);

    // Send order notification email (don't wait for it)
    sendOrderNotificationEmail({
      order_number: salesOrder.order_number,
      customer_name: orderData.customer_name,
      customer_email: orderData.customer_email,
      customer_phone: orderData.customer_phone,
      shipping_address: orderData.shipping_address,
      shipping_city: orderData.shipping_city,
      shipping_postal_code: orderData.shipping_postal_code,
      total_amount: totalAmount,
      items: validatedItems,
      order_date: salesOrder.order_date,
      payment_method: orderData.payment_method,
    }).catch(err => console.error('Email send failed:', err));

    // Create notification in database (don't wait for it)
    try {
      await supabase.from('notifications').insert({
        business_id: BUSINESS_ID,
        title: 'New Website Order',
        message: `New order ${salesOrder.order_number} from ${orderData.customer_name} - Rs ${Number(totalAmount).toFixed(2)}`,
        type: 'order',
        read: false,
        order_id: salesOrder.id,
      });
    } catch (notifError) {
      console.error('Failed to create notification:', notifError);
    }

    return {
      id: salesOrder.id,
      order_number: salesOrder.order_number,
      customer_email: salesOrder.customer_email,
      customer_phone: salesOrder.customer_phone,
      shipping_address: salesOrder.shipping_address,
      shipping_city: salesOrder.shipping_city,
      shipping_postal_code: salesOrder.shipping_postal_code,
      total_amount: salesOrder.total_amount,
      advance_payment_amount: salesOrder.advance_payment_amount,
      payment_slip_url: salesOrder.payment_slip_url,
      payment_slip_name: salesOrder.payment_slip_name,
      status: salesOrder.status,
      payment_method: salesOrder.payment_method,
      delivery_instructions: salesOrder.delivery_instructions,
      created_at: salesOrder.created_at,
      updated_at: salesOrder.updated_at
    };

  } catch (error) {
    console.error('Error creating order:', error);
    throw error;
  }
};

/**
 * Get order by ID
 */
export const getOrderById = async (orderId: string): Promise<Order | null> => {
  try {
    const { data: order, error } = await supabase
      .from('sales_orders')
      .select('*')
      .eq('id', orderId)
      .eq('business_id', BUSINESS_ID)
      .single();

    if (error) {
      console.error('Error fetching order:', error);
      return null;
    }

    return order;
  } catch (error) {
    console.error('Error in getOrderById:', error);
    return null;
  }
};

/**
 * Get order by order number
 */
export const getOrderByNumber = async (orderNumber: string): Promise<Order | null> => {
  try {
    const { data: order, error } = await supabase
      .from('sales_orders')
      .select('*')
      .eq('order_number', orderNumber)
      .eq('business_id', BUSINESS_ID)
      .single();

    if (error) {
      console.error('Error fetching order:', error);
      return null;
    }

    return order;
  } catch (error) {
    console.error('Error in getOrderByNumber:', error);
    return null;
  }
};

/**
 * Get order images by order ID
 */
export const getOrderImagesByOrderId = async (orderId: string): Promise<OrderImage[]> => {
  try {
    const { data, error } = await supabase
      .from('order_images')
      .select('id, order_id, image_url, sort_order, created_at')
      .eq('order_id', orderId)
      .order('sort_order', { ascending: true });

    if (error) {
      console.error('Error fetching order images:', error);
      return [];
    }

    return (data || []) as OrderImage[];
  } catch (error) {
    console.error('Error in getOrderImagesByOrderId:', error);
    return [];
  }
};
