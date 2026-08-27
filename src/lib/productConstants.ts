export const PRODUCT_CATEGORIES = [
  'Wallets',
  'Belts',
  'Bags',
  'Clutch Wallets',
  'Watch Straps',
  'Accessories',
  'Other',
] as const;

export type ProductFeatures = {
  dimensions?: string;
  cardSlots?: string;
  profile?: string;
  material?: string;
  stitching?: string;
  hardware?: string;
  aboutThisProduct?: string;
};

export const PRODUCT_FEATURE_LABELS: { key: keyof Omit<ProductFeatures, 'aboutThisProduct'>; label: string }[] = [
  { key: 'dimensions', label: 'Dimensions' },
  { key: 'cardSlots', label: 'Card Slots' },
  { key: 'profile', label: 'Profile' },
  { key: 'material', label: 'Material' },
  { key: 'stitching', label: 'Stitching' },
  { key: 'hardware', label: 'Hardware' },
];

export const BANK_DETAILS = {
  accountNo: '076020269000',
  bank: 'Hatton National Bank',
  branch: 'HNB - CINNAMON GARDENS Branch',
  accountName: 'JAYAMANNE M D V D',
};

export const CRAFTER_WHATSAPP = '94769876880';
