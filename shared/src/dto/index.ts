import {
  UserRole,
  OrderStatus,
  PaymentStatus,
  ProductStatus,
  DiscountType,
  CouponType,
  BlogStatus,
  FlashSaleStatus,
  Currency,
} from '../enums';

export interface CreateUserDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role?: UserRole;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface UpdateUserDto {
  firstName?: string;
  lastName?: string;
  phone?: string;
  role?: UserRole;
  isActive?: boolean;
}

export interface CreateProductDto {
  name: string;
  slug?: string;
  sku?: string;
  barcode?: string;
  description?: string;
  shortDescription?: string;
  price: number;
  compareAtPrice?: number;
  costPrice?: number;
  categoryId: string;
  brandId?: string;
  status?: ProductStatus;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  weight?: number;
  shippingClass?: string;
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
  relatedProductIds?: string[];
  crossSellIds?: string[];
  upSellIds?: string[];
  tags?: string[];
}

export interface UpdateProductDto extends Partial<CreateProductDto> {
  id: string;
}

export interface CreateCategoryDto {
  name: string;
  slug?: string;
  description?: string;
  image?: string;
  parentId?: string;
  isActive?: boolean;
  sortOrder?: number;
  metaTitle?: string;
  metaDescription?: string;
}

export interface CreateBrandDto {
  name: string;
  slug?: string;
  description?: string;
  logo?: string;
  website?: string;
  isActive?: boolean;
  sortOrder?: number;
  metaTitle?: string;
  metaDescription?: string;
}

export interface CreateOrderDto {
  userId: string;
  items: Array<{
    productId: string;
    variantId?: string;
    quantity: number;
    price: number;
  }>;
  shippingAddress: {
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
  };
  billingAddress?: Record<string, string>;
  paymentMethod: string;
  couponCode?: string;
  shippingMethodId?: string;
  notes?: string;
}

export interface CreateCouponDto {
  code: string;
  type: CouponType;
  value: number;
  minimumAmount?: number;
  maximumAmount?: number;
  usageLimit?: number;
  usageLimitPerUser?: number;
  usedCount?: number;
  startDate?: Date;
  endDate?: Date;
  isActive?: boolean;
  productIds?: string[];
  categoryIds?: string[];
  excludeProductIds?: string[];
  excludeCategoryIds?: string[];
}

export interface CreateBlogDto {
  title: string;
  slug?: string;
  content: string;
  excerpt?: string;
  featuredImage?: string;
  authorId: string;
  status?: BlogStatus;
  tags?: string[];
  publishedAt?: Date;
  metaTitle?: string;
  metaDescription?: string;
}

export interface CreateFlashSaleDto {
  name: string;
  description?: string;
  startDate: Date;
  endDate: Date;
  status?: FlashSaleStatus;
  productIds?: string[];
  discountType: DiscountType;
  discountValue: number;
}

export interface CreateReviewDto {
  productId: string;
  userId: string;
  rating: number;
  title?: string;
  comment: string;
  images?: string[];
}

export interface CreateAttributeDto {
  name: string;
  slug?: string;
  type: 'TEXT' | 'NUMBER' | 'COLOR' | 'SELECT' | 'MULTI_SELECT';
  options?: string[];
  isActive?: boolean;
  sortOrder?: number;
}

export interface CreateProductVariantDto {
  productId: string;
  name: string;
  sku?: string;
  barcode?: string;
  price: number;
  compareAtPrice?: number;
  costPrice?: number;
  stockQuantity: number;
  weight?: number;
  attributes: Array<{
    attributeId: string;
    value: string;
  }>;
  image?: string;
  isActive?: boolean;
}

export interface CreateShippingZoneDto {
  name: string;
  countries: string[];
  states?: string[];
  postalCodes?: string[];
  methods: Array<{
    name: string;
    type: string;
    rate: number;
    minOrderAmount?: number;
    maxOrderAmount?: number;
    estimatedDays?: string;
    isActive: boolean;
  }>;
}

export interface CreateTaxRateDto {
  name: string;
  country: string;
  state?: string;
  rate: number;
  isActive?: boolean;
}

export interface CreatePaymentSettingDto {
  provider: string;
  isActive: boolean;
  config: Record<string, string>;
  testMode?: boolean;
}

export interface CreateGiftCardDto {
  code?: string;
  amount: number;
  balance: number;
  recipientName?: string;
  recipientEmail?: string;
  senderName?: string;
  senderEmail?: string;
  message?: string;
  expiresAt?: Date;
  isActive?: boolean;
}

export interface SendEmailDto {
  to: string | string[];
  subject: string;
  template: string;
  data: Record<string, unknown>;
  from?: string;
}

export interface CreateRoleDto {
  name: string;
  description?: string;
  permissions: string[];
}

export interface CreatePermissionDto {
  name: string;
  description?: string;
  module: string;
  action: string;
}

export interface CreateMediaDto {
  url: string;
  filename: string;
  mimeType: string;
  size: number;
  width?: number;
  height?: number;
  alt?: string;
  title?: string;
  entityType?: string;
  entityId?: string;
}

export interface UpdateMediaDto {
  alt?: string;
  title?: string;
  entityType?: string;
  entityId?: string;
}

export interface CreateCMSPageDto {
  title: string;
  slug?: string;
  content: string;
  excerpt?: string;
  featuredImage?: string;
  isPublished?: boolean;
  metaTitle?: string;
  metaDescription?: string;
  sortOrder?: number;
}

export interface CreateNewsletterSubscriberDto {
  email: string;
  firstName?: string;
  lastName?: string;
}

export interface CreateReferralDto {
  referrerId: string;
  referredEmail: string;
}

export interface CreateAffiliateDto {
  userId: string;
  commissionRate: number;
  trackingCode: string;
  isActive?: boolean;
}

export interface StoreLocatorDto {
  name: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone?: string;
  email?: string;
  latitude?: number;
  longitude?: number;
  workingHours?: Record<string, { open: string; close: string }>;
  isActive?: boolean;
}
