import { supabase } from '@/integrations/supabase/client';
import { Product, InventoryItem, ProductHide, ProductVariant } from '@/integrations/supabase/types';
import { PRODUCT_CATEGORIES, ProductFeatures } from '@/lib/productConstants';

const BUSINESS_ID = '550e8400-e29b-41d4-a716-446655440000';
const GENERIC_CATEGORIES = new Set(['Leather Products', 'Raw Materials', 'Uncategorized']);

const parseAdditionalImages = (value: any): string[] => {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  try {
    return JSON.parse(value);
  } catch {
    return [];
  }
};

const parseProductFeatures = (item: InventoryItem): { specs: string[]; productFeatures: ProductFeatures } => {
  let specs: string[] = [];
  const productFeatures: ProductFeatures = {};

  try {
    if (item.specifications) {
      const parsed = JSON.parse(item.specifications);
      specs = Array.isArray(parsed.features) ? parsed.features : [];
      const pf = parsed.productFeatures || {};
      productFeatures.dimensions = pf.dimensions || parsed.dimensions || '';
      productFeatures.cardSlots = pf.cardSlots || '';
      productFeatures.profile = pf.profile || '';
      productFeatures.material = pf.material || '';
      productFeatures.stitching = pf.stitching || '';
      productFeatures.hardware = pf.hardware || '';
      productFeatures.aboutThisProduct = pf.aboutThisProduct || '';
    }
  } catch {
    if (typeof item.specifications === 'string' && item.specifications.trim() && item.specifications !== '{}') {
      specs = item.specifications.split('\n').map((line) => line.trim()).filter(Boolean);
    }
  }

  if (!productFeatures.dimensions && item.dimensions) {
    try {
      const parsedDims = JSON.parse(item.dimensions);
      if (parsedDims.length || parsedDims.width || parsedDims.height) {
        productFeatures.dimensions = `${parsedDims.length || 0} × ${parsedDims.width || 0} × ${parsedDims.height || 0} cm`;
      }
    } catch {
      // ignore non-json dimensions
    }
  }

  return { specs, productFeatures };
};

const transformInventoryItemToProduct = (
  item: InventoryItem,
  variants: ProductVariant[] = [],
  availableHides: ProductHide[] = []
): Product => {
  const { specs, productFeatures } = parseProductFeatures(item);

  let dimensions = { length: 0, width: 0, height: 0 };
  try {
    if (item.dimensions) {
      dimensions = JSON.parse(item.dimensions);
    }
  } catch {
    dimensions = { length: 0, width: 0, height: 0 };
  }

  return {
    id: item.id,
    name: item.name,
    price: item.sale_price || item.selling_price,
    originalPrice: item.sale_price ? item.selling_price : undefined,
    salePrice: item.sale_price || undefined,
    image: item.image_url || '/placeholder.svg?height=400&width=400',
    additional_images: parseAdditionalImages(item.additional_images),
    category: item.category || 'Uncategorized',
    description: item.description || '',
    specs,
    specifications: specs,
    productFeatures,
    inStock: (item.current_stock ?? 0) > 0,
    stock: item.current_stock ?? 0,
    isOnSale: !!item.sale_price,
    isFeatured: item.is_featured || false,
    rating: 4.5,
    weight: item.weight || undefined,
    dimensions: dimensions.length > 0 || dimensions.width > 0 || dimensions.height > 0 ? dimensions : undefined,
    metaDescription: item.meta_description || undefined,
    urlSlug: item.url_slug || undefined,
    sku: item.sku || undefined,
    unitOfMeasure: item.unit_of_measure,
    variants,
    availableHides
  };
};

export const fetchProducts = async (): Promise<Product[]> => {
  try {
    const { data, error } = await supabase
      .from('inventory_items')
      .select('*')
      .eq('business_id', BUSINESS_ID)
      .eq('is_website_item', true)
      .eq('is_active', true)
      .is('parent_item_id', null)
      .order('name', { ascending: true });

    if (error) {
      console.error('Error fetching products:', error);
      throw error;
    }

    if (!data || data.length === 0) {
      return [];
    }

    return data.map(transformInventoryItemToProduct);
  } catch (error) {
    console.error('Failed to fetch products:', error);
    return [];
  }
};

export const fetchFeaturedProducts = async (): Promise<Product[]> => {
  try {
    const { data, error } = await supabase
      .from('inventory_items')
      .select('*')
      .eq('business_id', BUSINESS_ID)
      .eq('is_website_item', true)
      .eq('is_active', true)
      .eq('is_featured', true)
      .is('parent_item_id', null)
      .order('name', { ascending: true });

    if (error) throw error;

    return data?.map(transformInventoryItemToProduct) || [];
  } catch (error) {
    console.error('Failed to fetch featured products:', error);
    return [];
  }
};

export const fetchProductsByCategory = async (category: string): Promise<Product[]> => {
  try {
    const { data, error } = await supabase
      .from('inventory_items')
      .select('*')
      .eq('business_id', BUSINESS_ID)
      .eq('is_website_item', true)
      .eq('is_active', true)
      .is('parent_item_id', null)
      .eq('category', category)
      .order('name', { ascending: true });

    if (error) throw error;

    return data?.map(transformInventoryItemToProduct) || [];
  } catch (error) {
    console.error('Failed to fetch products by category:', error);
    return [];
  }
};

export const fetchProductById = async (id: string): Promise<Product | null> => {
  try {
    const { data, error } = await supabase
      .from('inventory_items')
      .select('*')
      .eq('id', id)
      .eq('business_id', BUSINESS_ID)
      .eq('is_website_item', true)
      .eq('is_active', true)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw error;
    }

    if (!data) return null;

    const { data: linkedHidesData } = await (supabase as any)
      .from('inventory_item_hides')
      .select(`
        hide_id,
        hides(
          id,
          hide_name,
          animal_type,
          finishing,
          leather_grain,
          country,
          notes,
          hide_type,
          cost_per_product,
          is_available,
          hide_images(image_url, sort_order)
        )
      `)
      .eq('inventory_item_id', data.id)
      .eq('is_active', true);

    const { data: variantsData } = await supabase
      .from('inventory_items')
      .select('id, variant_name, selling_price, current_stock, image_url, additional_images')
      .eq('business_id', BUSINESS_ID)
      .eq('parent_item_id', data.id)
      .eq('is_variant', true)
      .eq('is_website_item', true)
      .eq('is_active', true)
      .order('variant_name', { ascending: true });

    const variants: ProductVariant[] = (variantsData || []).map((variant: any) => ({
      id: variant.id,
      name: variant.variant_name || `${data.name} Variant`,
      price: Number(variant.selling_price || data.selling_price || 0),
      stock: Number(variant.current_stock || 0),
      image: variant.image_url || data.image_url || '/placeholder.svg?height=400&width=400',
      additional_images: parseAdditionalImages(variant.additional_images).slice(0, 4)
    }));

    const availableHides: ProductHide[] = (linkedHidesData || [])
      .map((row: any) => row.hides)
      .filter((hide: any) => hide && hide.is_available)
      .map((hide: any) => {
        const imgs: string[] = (Array.isArray(hide.hide_images) ? hide.hide_images : [])
          .sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
          .map((img: any) => img?.image_url)
          .filter(Boolean);
        return {
          id: hide.id,
          hideName: hide.hide_name,
          animalType: hide.animal_type || 'Cow',
          finishing: hide.finishing || '',
          leatherGrain: hide.leather_grain || null,
          country: hide.country || null,
          notes: hide.notes || null,
          hideType: hide.hide_type || null,
          costPerProduct: Number(hide.cost_per_product || 0),
          imageUrls: imgs,
        };
      });

    return transformInventoryItemToProduct(data, variants, availableHides);
  } catch (error) {
    console.error('Failed to fetch product by ID:', error);
    return null;
  }
};

export const searchProducts = async (query: string): Promise<Product[]> => {
  try {
    const { data, error } = await supabase
      .from('inventory_items')
      .select('*')
      .eq('business_id', BUSINESS_ID)
      .eq('is_website_item', true)
      .eq('is_active', true)
      .is('parent_item_id', null)
      .or(`name.ilike.%${query}%,description.ilike.%${query}%,category.ilike.%${query}%`)
      .order('name', { ascending: true });

    if (error) throw error;

    return data?.map(transformInventoryItemToProduct) || [];
  } catch (error) {
    console.error('Failed to search products:', error);
    return [];
  }
};

export const fetchCategories = async (): Promise<string[]> => {
  try {
    const { data, error } = await supabase
      .from('inventory_items')
      .select('category')
      .eq('business_id', BUSINESS_ID)
      .eq('is_website_item', true)
      .eq('is_active', true)
      .is('parent_item_id', null)
      .not('category', 'is', null);

    if (error) throw error;

    const fromDb = (data?.map((item) => item.category).filter(Boolean) || []) as string[];
    const merged: string[] = [...PRODUCT_CATEGORIES];
    fromDb.forEach((category) => {
      if (category && !merged.includes(category) && !GENERIC_CATEGORIES.has(category)) {
        merged.push(category);
      }
    });
    return merged;
  } catch (error) {
    console.error('Failed to fetch categories:', error);
    return [...PRODUCT_CATEGORIES];
  }
};

export const fetchSaleProducts = async (): Promise<Product[]> => {
  try {
    const { data, error } = await supabase
      .from('inventory_items')
      .select('*')
      .eq('business_id', BUSINESS_ID)
      .eq('is_website_item', true)
      .eq('is_active', true)
      .is('parent_item_id', null)
      .not('sale_price', 'is', null)
      .order('name', { ascending: true });

    if (error) throw error;

    return data?.map(transformInventoryItemToProduct) || [];
  } catch (error) {
    console.error('Failed to fetch sale products:', error);
    return [];
  }
};
