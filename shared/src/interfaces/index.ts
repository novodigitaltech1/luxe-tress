export interface ISEOData {
  metaTitle?: string;
  metaDescription?: string;
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
  schema?: Record<string, unknown>;
  keywords?: string[];
}

export interface IAddress {
  id?: string;
  firstName: string;
  lastName: string;
  company?: string;
  address1: string;
  address2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
  isDefault?: boolean;
}

export interface IPriceRange {
  min: number;
  max: number;
  currency: string;
}

export interface IImage {
  id: string;
  url: string;
  alt: string;
  width?: number;
  height?: number;
  sortOrder?: number;
}

export interface IFilterOption {
  label: string;
  value: string;
  count?: number;
}

export interface IProductFilter {
  categories?: string[];
  brands?: string[];
  priceMin?: number;
  priceMax?: number;
  colors?: string[];
  lengths?: string[];
  textures?: string[];
  ratings?: number;
  inStock?: boolean;
  onSale?: boolean;
  isNew?: boolean;
  attributes?: Record<string, string[]>;
}

export interface IWishlistItem {
  id: string;
  productId: string;
  variantId?: string;
  createdAt: Date;
}

export interface ICartItem {
  id: string;
  productId: string;
  variantId?: string;
  quantity: number;
  price: number;
  product?: any;
  variant?: any;
}

export interface IOrderItem {
  id: string;
  productId: string;
  variantId?: string;
  quantity: number;
  price: number;
  total: number;
  product?: any;
  variant?: any;
}

export interface IEmailTemplate {
  subject: string;
  html: string;
  text?: string;
}

export interface IExportOptions {
  format: 'csv' | 'xlsx' | 'json';
  columns?: string[];
  filters?: Record<string, unknown>;
  dateRange?: {
    from: Date;
    to: Date;
  };
}

export interface IImportResult {
  totalRows: number;
  successCount: number;
  errorCount: number;
  errors: Array<{
    row: number;
    field?: string;
    message: string;
  }>;
}
