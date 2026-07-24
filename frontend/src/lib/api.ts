import type {
  Product,
  Category,
  Brand,
  Order,
  Cart,
  User,
  Review,
  Blog,
  Coupon,
  WishlistItem,
  ApiResponse,
  AuthTokens,
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  ProductFilters,
  SearchFilters,
  NewsletterSubscribe,
  ContactForm,
  SearchResult,
} from "@/types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1";

let accessToken: string | null = null;
let refreshToken: string | null = null;

if (typeof window !== "undefined") {
  accessToken = localStorage.getItem("accessToken");
  refreshToken = localStorage.getItem("refreshToken");
}

export function setTokens(access: string, refresh: string): void {
  accessToken = access;
  refreshToken = refresh;
  if (typeof window !== "undefined") {
    localStorage.setItem("accessToken", access);
    localStorage.setItem("refreshToken", refresh);
  }
}

export function clearTokens(): void {
  accessToken = null;
  refreshToken = null;
  if (typeof window !== "undefined") {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
  }
}

export function getAccessToken(): string | null {
  if (typeof window !== "undefined" && !accessToken) {
    accessToken = localStorage.getItem("accessToken");
  }
  return accessToken;
}

export function getRefreshToken(): string | null {
  if (typeof window !== "undefined" && !refreshToken) {
    refreshToken = localStorage.getItem("refreshToken");
  }
  return refreshToken;
}

export function isAuthenticated(): boolean {
  return !!getAccessToken();
}

async function refreshAccessToken(): Promise<boolean> {
  const currentRefreshToken = getRefreshToken();
  if (!currentRefreshToken) return false;

  try {
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: currentRefreshToken }),
    });

    if (!response.ok) {
      clearTokens();
      return false;
    }

    const data = await response.json();
    if (data.success && data.data) {
      const accessToken = data.data.accessToken || data.data.tokens?.accessToken;
      const refreshToken = data.data.refreshToken || data.data.tokens?.refreshToken;
      if (accessToken && refreshToken) {
        setTokens(accessToken, refreshToken);
        return true;
      }
    }

    clearTokens();
    return false;
  } catch {
    clearTokens();
    return false;
  }
}

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
}

async function request<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<ApiResponse<T>> {
  const { params, ...fetchOptions } = options;

  let url = `${API_BASE_URL}${endpoint}`;
  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        searchParams.set(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(fetchOptions.headers as Record<string, string>),
  };

  const currentToken = getAccessToken();
  if (currentToken) {
    headers["Authorization"] = `Bearer ${currentToken}`;
  }

  try {
    const response = await fetch(url, {
      ...fetchOptions,
      headers,
    });

    if (response.status === 401) {
      if (currentToken) {
        const refreshed = await refreshAccessToken();
        if (refreshed) {
          const newToken = getAccessToken();
          headers["Authorization"] = `Bearer ${newToken}`;
          const retryResponse = await fetch(url, {
            ...fetchOptions,
            headers,
          });

          if (!retryResponse.ok) {
            const errorData = await retryResponse.json().catch(() => null);
            throw new ApiError(
              errorData?.message || `Request failed with status ${retryResponse.status}`,
              retryResponse.status,
              errorData
            );
          }

          return retryResponse.json();
        }
      }
      clearTokens();
      if (typeof window !== "undefined" && !window.location.pathname.includes("/login")) {
        window.location.href = "/login";
      }
      throw new ApiError("Authentication required", 401);
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new ApiError(
        errorData?.message || `Request failed with status ${response.status}`,
        response.status,
        errorData
      );
    }

    return response.json();
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(
      error instanceof Error ? error.message : "Network error",
      0
    );
  }
}

export class ApiError extends Error {
  status: number;
  data?: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

export const authApi = {
  login: (data: LoginRequest) =>
    request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  register: (data: RegisterRequest) =>
    request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  logout: () =>
    request<void>("/auth/logout", { method: "POST" }),

  getProfile: () =>
    request<User>("/auth/profile"),

  updateProfile: (data: Partial<User>) =>
    request<User>("/auth/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    request<void>("/auth/change-password", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  forgotPassword: (email: string) =>
    request<void>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  resetPassword: (data: { token: string; password: string }) =>
    request<void>("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  verifyEmail: (token: string) =>
    request<void>("/auth/verify-email", {
      method: "POST",
      body: JSON.stringify({ token }),
    }),
};

export const productsApi = {
  getAll: (filters?: ProductFilters) =>
    request<Product[]>("/products", { params: filters as unknown as Record<string, string | number | boolean | undefined> }),

  getBySlug: (slug: string) =>
    request<Product>(`/products/${slug}`),

  getById: (id: string) =>
    request<Product>(`/products/id/${id}`),

  getFeatured: () =>
    request<Product[]>("/products/featured"),

  getNewArrivals: () =>
    request<Product[]>("/products/new-arrivals"),

  getBestSellers: () =>
    request<Product[]>("/products/best-sellers"),

  getRelated: (slug: string) =>
    request<Product[]>(`/products/${slug}/related`),

  getReviews: (slug: string, page?: number, limit?: number) =>
    request<Review[]>(`/products/${slug}/reviews`, {
      params: { page, limit },
    }),

  createReview: (slug: string, data: { title: string; comment: string; rating: number }) =>
    request<Review>(`/products/${slug}/reviews`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

export const categoriesApi = {
  getAll: () =>
    request<Category[]>("/categories"),

  getBySlug: (slug: string) =>
    request<Category>(`/categories/${slug}`),

  getProducts: (slug: string, filters?: ProductFilters) =>
    request<Product[]>(`/categories/${slug}/products`, {
      params: filters as unknown as Record<string, string | number | boolean | undefined>,
    }),
};

export const brandsApi = {
  getAll: () =>
    request<Brand[]>("/brands"),

  getBySlug: (slug: string) =>
    request<Brand>(`/brands/${slug}`),

  getProducts: (slug: string, filters?: ProductFilters) =>
    request<Product[]>(`/brands/${slug}/products`, {
      params: filters as unknown as Record<string, string | number | boolean | undefined>,
    }),
};

export const ordersApi = {
  getAll: (page?: number, limit?: number) =>
    request<Order[]>("/orders/my-orders", { params: { page, limit } }),

  getById: (id: string) =>
    request<Order>(`/orders/${id}`),

  create: (data: {
    shippingAddress: {
      firstName: string;
      lastName: string;
      address1: string;
      address2?: string;
      city: string;
      state: string;
      postalCode: string;
      country: string;
      phone: string;
    };
    billingAddress?: {
      firstName: string;
      lastName: string;
      address1: string;
      address2?: string;
      city: string;
      state: string;
      postalCode: string;
      country: string;
      phone: string;
    };
    items: Array<{
      productId: string;
      variantId?: string;
      quantity: number;
      price: number;
    }>;
    subtotal: number;
    tax: number;
    shipping: number;
    total: number;
    paymentMethod?: string;
    shippingMethod?: string;
    couponCode?: string;
    notes?: string;
  }) =>
    request<Order>("/orders", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  cancel: (id: string) =>
    request<Order>(`/orders/${id}/cancel`, { method: "POST" }),
};

export const cartApi = {
  get: () =>
    request<Cart>("/cart"),

  addItem: (productId: string, quantity: number, variantId?: string) =>
    request<Cart>("/cart/items", {
      method: "POST",
      body: JSON.stringify({ productId, quantity, variantId }),
    }),

  updateItem: (itemId: string, quantity: number) =>
    request<Cart>(`/cart/items/${itemId}`, {
      method: "PUT",
      body: JSON.stringify({ quantity }),
    }),

  removeItem: (itemId: string) =>
    request<Cart>(`/cart/items/${itemId}`, { method: "DELETE" }),

  clear: () =>
    request<void>("/cart", { method: "DELETE" }),

  applyCoupon: (code: string) =>
    request<Cart>("/cart/coupon", {
      method: "POST",
      body: JSON.stringify({ code }),
    }),

  removeCoupon: () =>
    request<Cart>("/cart/coupon", { method: "DELETE" }),
};

export const wishlistApi = {
  getAll: () =>
    request<WishlistItem[]>("/wishlist"),

  add: (productId: string) =>
    request<WishlistItem>("/wishlist", {
      method: "POST",
      body: JSON.stringify({ productId }),
    }),

  remove: (productId: string) =>
    request<void>(`/wishlist/${productId}`, { method: "DELETE" }),

  check: (productId: string) =>
    request<{ isInWishlist: boolean }>(`/wishlist/check/${productId}`),
};

export const reviewsApi = {
  getAll: (page?: number, limit?: number) =>
    request<Review[]>("/reviews", { params: { page, limit } }),

  getById: (id: string) =>
    request<Review>(`/reviews/${id}`),

  update: (id: string, data: { title?: string; comment?: string; rating?: number }) =>
    request<Review>(`/reviews/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    request<void>(`/reviews/${id}`, { method: "DELETE" }),

  markHelpful: (id: string) =>
    request<Review>(`/reviews/${id}/helpful`, { method: "POST" }),
};

export const searchApi = {
  search: (filters: SearchFilters) =>
    request<SearchResult>("/search", { params: filters as unknown as Record<string, string | number | boolean | undefined> }),

  getSuggestions: (q: string) =>
    request<string[]>("/search/suggestions", { params: { q } }),
};

export const blogsApi = {
  getAll: (page?: number, limit?: number) =>
    request<Blog[]>("/blogs", { params: { page, limit } }),

  getBySlug: (slug: string) =>
    request<Blog>(`/blogs/${slug}`),

  getRelated: (slug: string) =>
    request<Blog[]>(`/blogs/${slug}/related`),
};

export const couponsApi = {
  validate: (code: string) =>
    request<Coupon>("/coupons/validate", {
      method: "POST",
      body: JSON.stringify({ code }),
    }),
};

export const newsletterApi = {
  subscribe: (data: NewsletterSubscribe) =>
    request<void>("/newsletter/subscribe", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  unsubscribe: (email: string) =>
    request<void>("/newsletter/unsubscribe", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
};

export const contactApi = {
  submit: (data: ContactForm) =>
    request<void>("/contact", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

export const addressesApi = {
  getAll: () =>
    request<import("@/types").Address[]>("/users/me/addresses"),

  create: (data: import("@/types").Address) => {
    const { type, id, ...rest } = data as any;
    return request<import("@/types").Address>("/users/me/addresses", {
      method: "POST",
      body: JSON.stringify(rest),
    });
  },

  update: (id: string, data: Partial<import("@/types").Address>) => {
    const { type, id: _id, ...rest } = data as any;
    return request<import("@/types").Address>(`/users/me/addresses/${id}`, {
      method: "PUT",
      body: JSON.stringify(rest),
    });
  },

  delete: (id: string) =>
    request<void>(`/users/me/addresses/${id}`, { method: "DELETE" }),

  setDefault: (id: string) =>
    request<import("@/types").Address>(`/users/me/addresses/${id}`, {
      method: "PUT",
      body: JSON.stringify({ isDefault: true }),
    }),
};

export const uploadApi = {
  uploadImage: async (file: File) => {
    const currentToken = getAccessToken();
    if (!currentToken) {
      throw new Error("Access token is required");
    }

    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${API_BASE_URL}/upload/image`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${currentToken}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: "An error occurred" }));
      throw new Error(error.message || `HTTP error ${response.status}`);
    }

    return response.json();
  },
};

export interface NavChildItem {
  id: string;
  label: string;
  href: string;
  isExternal?: boolean;
  sortOrder: number;
}

export interface NavItem {
  id: string;
  label: string;
  href: string;
  isExternal?: boolean;
  sortOrder: number;
  children?: NavChildItem[];
}

export interface FooterLinkItem {
  id: string;
  label: string;
  href: string;
  isExternal?: boolean;
  sortOrder: number;
}

export interface FooterLinkSection {
  id: string;
  sectionTitle: string;
  sortOrder: number;
  links: FooterLinkItem[];
}

export interface SocialLinkItem {
  id: string;
  platform: string;
  href: string;
  icon: string;
  label: string;
  sortOrder: number;
  isActive: boolean;
}

export interface PaymentMethodItem {
  id: string;
  name: string;
  sortOrder: number;
  isActive: boolean;
}

export interface MenusData {
  header: NavItem[] | null;
  footerLinks: FooterLinkSection[] | null;
  socialLinks: SocialLinkItem[] | null;
  paymentMethods: PaymentMethodItem[] | null;
}

export const menusApi = {
  getAll: () =>
    request<MenusData>("/settings/public/menus"),
};

export const cmsApi = {
  getBySlug: (slug: string) =>
    request<any>(`/cms/slug/${slug}`),
};

export const slidersApi = {
  getHome: () =>
    request<any[]>("/settings/public/sliders"),
};

export const siteApi = {
  getSettings: () =>
    request<{ logo: { type: string; text?: string; url?: string } | null; footerText: string | null }>("/settings/public/site"),
};
