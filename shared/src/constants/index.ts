export const PAGINATION_DEFAULTS = {
  PAGE: 1,
  LIMIT: 20,
  MAX_LIMIT: 100,
  MIN_LIMIT: 1,
} as const;

export const CACHE_TTL = {
  SHORT: 60,
  MEDIUM: 300,
  LONG: 3600,
  DAY: 86400,
  WEEK: 604800,
} as const;

export const CACHE_KEYS = {
  PRODUCTS: 'products',
  CATEGORIES: 'categories',
  BRANDS: 'brands',
  HOME_BANNERS: 'home:banners',
  HOME_FEATURED: 'home:featured',
  HOME_BEST_SELLERS: 'home:best_sellers',
  HOME_NEW_ARRIVALS: 'home:new_arrivals',
  FLASH_SALES: 'flash_sales',
  SEARCH_SUGGESTIONS: 'search:suggestions',
  POPULAR_SEARCHES: 'search:popular',
  USER_WISHLIST: 'wishlist:user',
  USER_CART: 'cart:user',
  SETTINGS: 'settings',
  CURRENCIES: 'currencies',
} as const;

export const PRODUCT_CONSTANTS = {
  MAX_IMAGES: 20,
  MAX_VARIANTS: 100,
  MAX_ATTRIBUTES: 50,
  MAX_OPTIONS_PER_ATTRIBUTE: 100,
  MIN_IMAGES: 1,
  SKU_MAX_LENGTH: 100,
  BARCODE_MAX_LENGTH: 50,
  NAME_MAX_LENGTH: 255,
  SLUG_MAX_LENGTH: 280,
  SHORT_DESCRIPTION_MAX: 500,
  DESCRIPTION_MAX: 50000,
  WEIGHT_MAX: 99999.99,
  PRICE_MAX: 9999999.99,
} as const;

export const USER_CONSTANTS = {
  NAME_MIN_LENGTH: 2,
  NAME_MAX_LENGTH: 100,
  EMAIL_MAX_LENGTH: 255,
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_MAX_LENGTH: 128,
  PHONE_MAX_LENGTH: 20,
  MAX_LOGIN_ATTEMPTS: 5,
  LOCKOUT_DURATION_MINUTES: 30,
} as const;

export const ORDER_CONSTANTS = {
  ORDER_NUMBER_PREFIX: 'LT',
  ORDER_NUMBER_LENGTH: 12,
  MAX_ITEMS_PER_ORDER: 100,
  CANCELLATION_WINDOW_HOURS: 24,
} as const;

export const FILE_CONSTANTS = {
  MAX_FILE_SIZE_MB: 10,
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'],
  ALLOWED_DOCUMENT_TYPES: [
    'application/pdf',
    'text/csv',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ],
  IMAGE_QUALITY: 85,
  THUMBNAIL_WIDTH: 300,
  MEDIUM_WIDTH: 800,
  LARGE_WIDTH: 1200,
} as const;

export const VALIDATION_CONSTANTS = {
  SLUG_REGEX: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  PHONE_REGEX: /^\+?[\d\s-()]+$/,
  HEX_COLOR_REGEX: /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/,
  SKU_REGEX: /^[A-Za-z0-9_-]+$/,
} as const;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_ERROR: 500,
} as const;

export const EMAIL_TEMPLATES = {
  WELCOME: 'welcome',
  FORGOT_PASSWORD: 'forgot_password',
  ORDER_CONFIRMATION: 'order_confirmation',
  ORDER_SHIPPED: 'order_shipped',
  ORDER_DELIVERED: 'order_delivered',
  ORDER_CANCELLED: 'order_cancelled',
  PAYMENT_RECEIVED: 'payment_received',
  PAYMENT_FAILED: 'payment_failed',
  RESET_PASSWORD: 'reset_password',
  VERIFY_EMAIL: 'verify_email',
  REVIEW_APPROVED: 'review_approved',
  LOW_STOCK: 'low_stock',
  GIFT_CARD: 'gift_card',
} as const;
