import { supabase } from '@/integrations/supabase/client';

const MAX_REVIEWS = 10;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export interface CustomerReview {
  id: string;
  image_url: string;
  remark: string;
  created_at: string;
}

export const uploadReviewImage = async (file: File): Promise<string> => {
  if (!file) throw new Error('Image is required');
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error('Image must be 5MB or smaller');
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Image must be JPG, PNG, or WEBP');
  }

  const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const extension = sanitizedName.includes('.') ? sanitizedName.split('.').pop() : 'jpg';
  const objectPath = `reviews/${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;

  const { data, error } = await supabase.storage
    .from('customer-reviews')
    .upload(objectPath, file, { cacheControl: '3600', upsert: false });

  if (error) {
    console.error('Review image upload failed:', error);
    throw new Error(`Failed to upload image: ${error.message}`);
  }

  const { data: publicData } = supabase.storage.from('customer-reviews').getPublicUrl(data.path);
  return publicData.publicUrl;
};

export const submitReview = async (imageUrl: string, remark: string): Promise<CustomerReview> => {
  const { data, error } = await (supabase as any)
    .from('customer_reviews')
    .insert({ image_url: imageUrl, remark: remark.trim() })
    .select()
    .single();

  if (error) throw new Error(`Failed to submit review: ${error.message}`);

  // Keep only latest 10: fetch all ordered by created_at desc, delete IDs beyond 10
  const { data: allReviews } = await (supabase as any)
    .from('customer_reviews')
    .select('id')
    .order('created_at', { ascending: false });

  if (allReviews && allReviews.length > MAX_REVIEWS) {
    const idsToDelete = allReviews.slice(MAX_REVIEWS).map((r: { id: string }) => r.id);
    await (supabase as any).from('customer_reviews').delete().in('id', idsToDelete);
  }

  return data;
};

export const fetchReviews = async (): Promise<CustomerReview[]> => {
  const { data, error } = await (supabase as any)
    .from('customer_reviews')
    .select('id, image_url, remark, created_at')
    .order('created_at', { ascending: false })
    .limit(MAX_REVIEWS);

  if (error) throw new Error(`Failed to fetch reviews: ${error.message}`);
  return data || [];
};
