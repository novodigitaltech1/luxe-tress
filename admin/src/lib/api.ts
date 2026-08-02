import type {
  ApiResponse,
  PaginatedResponse,
  Product,
  Category,
  Brand,
  Order,
  Customer,
  Review,
  Coupon,
  BlogPost,
  Media,
  DashboardStats,
  SalesData,
  AdminUser,
  Role,
  Notification,
} from "@/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1";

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

function redirectToLogin() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("admin_token");
    window.location.href = "/login";
  }
}

class ApiClient {
  private baseUrl: string;
  private token: string | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  setToken(token: string | null) {
    this.token = token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...((options.headers as Record<string, string>) || {}),
    };

    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`;
    } else if (typeof window !== "undefined") {
      const stored = localStorage.getItem("admin_token");
      if (stored) {
        this.token = stored;
        headers["Authorization"] = `Bearer ${stored}`;
      }
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      if (response.status === 401) {
        redirectToLogin();
      }
      const error = await response.json().catch(() => ({ message: "An error occurred" }));
      throw new ApiError(error.message || `HTTP error ${response.status}`, response.status, error);
    }

    return response.json();
  }

  private async uploadRequest<T>(
    endpoint: string,
    formData: FormData
  ): Promise<T> {
    const headers: Record<string, string> = {};
    const token = this.token || (typeof window !== "undefined" ? localStorage.getItem("admin_token") : null);
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: "POST",
      headers,
      body: formData,
    });

    if (!response.ok) {
      if (response.status === 401) {
        redirectToLogin();
      }
      const error = await response.json().catch(() => ({ message: "An error occurred" }));
      throw new ApiError(error.message || `HTTP error ${response.status}`, response.status, error);
    }

    return response.json();
  }

  // Dashboard
  async getDashboardStats(params?: { dateFrom?: string; dateTo?: string }): Promise<ApiResponse<any>> {
    const searchParams = new URLSearchParams();
    if (params?.dateFrom) searchParams.set("dateFrom", params.dateFrom);
    if (params?.dateTo) searchParams.set("dateTo", params.dateTo);
    const query = searchParams.toString();
    return this.request(`/analytics/dashboard${query ? `?${query}` : ""}`);
  }

  async getSalesData(params?: { dateFrom?: string; dateTo?: string; groupBy?: string }): Promise<ApiResponse<any>> {
    const searchParams = new URLSearchParams();
    if (params?.dateFrom) searchParams.set("dateFrom", params.dateFrom);
    if (params?.dateTo) searchParams.set("dateTo", params.dateTo);
    if (params?.groupBy) searchParams.set("groupBy", params.groupBy);
    const query = searchParams.toString();
    return this.request(`/analytics/sales${query ? `?${query}` : ""}`);
  }

  async getTrafficAnalytics(params?: { dateFrom?: string; dateTo?: string }): Promise<ApiResponse<any>> {
    const searchParams = new URLSearchParams();
    if (params?.dateFrom) searchParams.set("dateFrom", params.dateFrom);
    if (params?.dateTo) searchParams.set("dateTo", params.dateTo);
    const query = searchParams.toString();
    return this.request(`/analytics/traffic${query ? `?${query}` : ""}`);
  }

  async getProductAnalytics(params?: { dateFrom?: string; dateTo?: string }): Promise<ApiResponse<any>> {
    const searchParams = new URLSearchParams();
    if (params?.dateFrom) searchParams.set("dateFrom", params.dateFrom);
    if (params?.dateTo) searchParams.set("dateTo", params.dateTo);
    const query = searchParams.toString();
    return this.request(`/analytics/products${query ? `?${query}` : ""}`);
  }

  async getUserAnalytics(): Promise<ApiResponse<any>> {
    return this.request("/analytics/users");
  }

  async trackPageView(path: string, referrer?: string): Promise<void> {
    try {
      await fetch(`${this.baseUrl}/analytics/track`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path, referrer: referrer || (typeof document !== "undefined" ? document.referrer : undefined), sessionId: typeof window !== "undefined" ? localStorage.getItem("analytics_session") || (() => { const id = Math.random().toString(36).substr(2, 16); localStorage.setItem("analytics_session", id); return id; })() : undefined }),
        keepalive: true,
      });
    } catch {}
  }

  // Products
  async getProducts(params?: {
    page?: number;
    pageSize?: number;
    search?: string;
    status?: string;
    categoryId?: string;
    brandId?: string;
  }): Promise<ApiResponse<PaginatedResponse<Product>>> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.pageSize) searchParams.set("limit", params.pageSize.toString());
    if (params?.search) searchParams.set("search", params.search);
    if (params?.status) searchParams.set("status", params.status);
    if (params?.categoryId) searchParams.set("categoryId", params.categoryId);
    if (params?.brandId) searchParams.set("brandId", params.brandId);
    const query = searchParams.toString();
    return this.request(`/products${query ? `?${query}` : ""}`);
  }

  async getProduct(id: string): Promise<ApiResponse<Product>> {
    return this.request(`/products/${id}`);
  }

  async createProduct(data: Partial<Product>): Promise<ApiResponse<Product>> {
    return this.request("/products", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateProduct(id: string, data: Partial<Product>): Promise<ApiResponse<Product>> {
    return this.request(`/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteProduct(id: string): Promise<ApiResponse<null>> {
    return this.request(`/products/${id}`, { method: "DELETE" });
  }

  async importProducts(products: any[]): Promise<ApiResponse<{ created: number; skipped: number; errors: string[] }>> {
    return this.request("/products/import", {
      method: "POST",
      body: JSON.stringify({ products }),
    });
  }

  async bulkDeleteProducts(ids: string[]): Promise<ApiResponse<null>> {
    return this.request("/products/bulk-delete", {
      method: "POST",
      body: JSON.stringify({ ids }),
    });
  }

  async updateProductStatus(id: string, status: string): Promise<ApiResponse<Product>> {
    return this.request(`/products/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  }

  async addProductImage(productId: string, data: { url: string; alt?: string; isPrimary?: boolean }): Promise<ApiResponse<any>> {
    return this.request(`/products/${productId}/images`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async removeProductImage(imageId: string): Promise<ApiResponse<any>> {
    return this.request(`/products/images/${imageId}`, { method: "DELETE" });
  }

  // Categories
  async getCategories(): Promise<ApiResponse<Category[]>> {
    return this.request("/categories");
  }

  async getCategory(id: string): Promise<ApiResponse<Category>> {
    return this.request(`/categories/${id}`);
  }

  async createCategory(data: Partial<Category>): Promise<ApiResponse<Category>> {
    return this.request("/categories", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateCategory(id: string, data: Partial<Category>): Promise<ApiResponse<Category>> {
    return this.request(`/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteCategory(id: string): Promise<ApiResponse<null>> {
    return this.request(`/categories/${id}`, { method: "DELETE" });
  }

  // Brands
  async getBrands(): Promise<ApiResponse<Brand[]>> {
    return this.request("/brands");
  }

  async getBrand(id: string): Promise<ApiResponse<Brand>> {
    return this.request(`/brands/${id}`);
  }

  async createBrand(data: Partial<Brand>): Promise<ApiResponse<Brand>> {
    return this.request("/brands", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateBrand(id: string, data: Partial<Brand>): Promise<ApiResponse<Brand>> {
    return this.request(`/brands/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteBrand(id: string): Promise<ApiResponse<null>> {
    return this.request(`/brands/${id}`, { method: "DELETE" });
  }

  // Orders
  async getOrders(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    paymentStatus?: string;
    dateFrom?: string;
    dateTo?: string;
  }): Promise<ApiResponse<PaginatedResponse<Order>>> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.limit) searchParams.set("limit", params.limit.toString());
    if (params?.search) searchParams.set("search", params.search);
    if (params?.status) searchParams.set("status", params.status);
    if (params?.paymentStatus) searchParams.set("paymentStatus", params.paymentStatus);
    if (params?.dateFrom) searchParams.set("dateFrom", params.dateFrom);
    if (params?.dateTo) searchParams.set("dateTo", params.dateTo);
    const query = searchParams.toString();
    return this.request(`/orders${query ? `?${query}` : ""}`);
  }

  async getOrder(id: string): Promise<ApiResponse<Order>> {
    return this.request(`/orders/${id}`);
  }

  async updateOrderStatus(id: string, status: string, note?: string): Promise<ApiResponse<Order>> {
    return this.request(`/orders/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status, note }),
    });
  }

  async updatePaymentStatus(id: string, paymentStatus: string): Promise<ApiResponse<Order>> {
    return this.request(`/orders/${id}/payment-status`, {
      method: "PUT",
      body: JSON.stringify({ paymentStatus }),
    });
  }

  async updateOrderNotes(id: string, notes: string): Promise<ApiResponse<Order>> {
    return this.request(`/orders/${id}/notes`, {
      method: "PUT",
      body: JSON.stringify({ notes }),
    });
  }

  async bulkUpdateOrderStatus(ids: string[], status: string): Promise<ApiResponse<any>> {
    return this.request("/orders/bulk/status", {
      method: "PUT",
      body: JSON.stringify({ ids, status }),
    });
  }

  async exportOrders(params?: { status?: string; dateFrom?: string; dateTo?: string }): Promise<string> {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.set("status", params.status);
    if (params?.dateFrom) searchParams.set("dateFrom", params.dateFrom);
    if (params?.dateTo) searchParams.set("dateTo", params.dateTo);
    const query = searchParams.toString();
    const token = this.token || (typeof window !== "undefined" ? localStorage.getItem("admin_token") : null);
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const response = await fetch(`${this.baseUrl}/orders/export${query ? `?${query}` : ""}`, { headers });
    return response.text();
  }

  async addOrderNote(id: string, note: string): Promise<ApiResponse<Order>> {
    return this.request(`/orders/${id}/notes`, {
      method: "PUT",
      body: JSON.stringify({ notes: note }),
    });
  }

  async refundOrder(id: string, amount: number, reason: string): Promise<ApiResponse<Order>> {
    return this.request(`/orders/${id}/refund`, {
      method: "POST",
      body: JSON.stringify({ amount, reason }),
    });
  }

  // Customers
  async getCustomers(params?: {
    page?: number;
    pageSize?: number;
    search?: string;
  }): Promise<ApiResponse<PaginatedResponse<Customer>>> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.pageSize) searchParams.set("limit", params.pageSize.toString());
    if (params?.search) searchParams.set("search", params.search);
    searchParams.set("role", "CUSTOMER");
    const query = searchParams.toString();
    return this.request(`/users?${query}`);
  }

  async getCustomer(id: string): Promise<ApiResponse<Customer>> {
    return this.request(`/customers/${id}`);
  }

  async getCustomerOrders(id: string): Promise<ApiResponse<Order[]>> {
    return this.request(`/customers/${id}/orders`);
  }

  async deleteCustomer(id: string): Promise<ApiResponse<{ message: string }>> {
    return this.request(`/customers/${id}`, { method: "DELETE" });
  }

  // Reviews
  async getReviews(params?: {
    page?: number;
    pageSize?: number;
    status?: string;
    productId?: string;
  }): Promise<ApiResponse<PaginatedResponse<Review>>> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.pageSize) searchParams.set("limit", params.pageSize.toString());
    if (params?.status) searchParams.set("status", params.status);
    if (params?.productId) searchParams.set("productId", params.productId);
    const query = searchParams.toString();
    return this.request(`/reviews${query ? `?${query}` : ""}`);
  }

  async updateReviewStatus(id: string, status: string): Promise<ApiResponse<Review>> {
    return this.request(`/reviews/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  }

  async deleteReview(id: string): Promise<ApiResponse<null>> {
    return this.request(`/reviews/${id}`, { method: "DELETE" });
  }

  // Coupons
  async getCoupons(): Promise<ApiResponse<Coupon[]>> {
    return this.request("/coupons");
  }

  async getCoupon(id: string): Promise<ApiResponse<Coupon>> {
    return this.request(`/coupons/${id}`);
  }

  async createCoupon(data: Partial<Coupon>): Promise<ApiResponse<Coupon>> {
    return this.request("/coupons", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateCoupon(id: string, data: Partial<Coupon>): Promise<ApiResponse<Coupon>> {
    return this.request(`/coupons/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteCoupon(id: string): Promise<ApiResponse<null>> {
    return this.request(`/coupons/${id}`, { method: "DELETE" });
  }

  // Blog Posts
  async getBlogPosts(params?: {
    page?: number;
    pageSize?: number;
    status?: string;
  }): Promise<ApiResponse<PaginatedResponse<BlogPost>>> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.pageSize) searchParams.set("limit", params.pageSize.toString());
    if (params?.status) searchParams.set("status", params.status);
    const query = searchParams.toString();
    return this.request(`/blogs${query ? `?${query}` : ""}`);
  }

  async getBlogPost(id: string): Promise<ApiResponse<BlogPost>> {
    return this.request(`/blogs/${id}`);
  }

  async createBlogPost(data: Partial<BlogPost>): Promise<ApiResponse<BlogPost>> {
    return this.request("/blogs", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateBlogPost(id: string, data: Partial<BlogPost>): Promise<ApiResponse<BlogPost>> {
    return this.request(`/blogs/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteBlogPost(id: string): Promise<ApiResponse<null>> {
    return this.request(`/blogs/${id}`, { method: "DELETE" });
  }

  // Media
  async getMedia(params?: {
    page?: number;
    pageSize?: number;
    search?: string;
  }): Promise<ApiResponse<PaginatedResponse<Media>>> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.pageSize) searchParams.set("limit", params.pageSize.toString());
    if (params?.search) searchParams.set("search", params.search);
    const query = searchParams.toString();
    return this.request(`/upload/images${query ? `?${query}` : ""}`);
  }

  async uploadMedia(file: File): Promise<ApiResponse<Media>> {
    const formData = new FormData();
    formData.append("file", file);
    return this.uploadRequest("/upload/image", formData);
  }

  async deleteMedia(id: string): Promise<ApiResponse<null>> {
    return this.request(`/upload/images/${id}`, { method: "DELETE" });
  }

  // Admin Users
  async getAdminUsers(): Promise<ApiResponse<AdminUser[]>> {
    return this.request("/users");
  }

  async createAdminUser(data: Partial<AdminUser> & { password: string }): Promise<ApiResponse<AdminUser>> {
    return this.request("/users", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateAdminUser(id: string, data: Partial<AdminUser>): Promise<ApiResponse<AdminUser>> {
    return this.request(`/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteAdminUser(id: string): Promise<ApiResponse<null>> {
    return this.request(`/users/${id}`, { method: "DELETE" });
  }

  // Roles
  async getRoles(): Promise<ApiResponse<Role[]>> {
    return this.request("/roles");
  }

  async createRole(data: Partial<Role>): Promise<ApiResponse<Role>> {
    return this.request("/roles", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateRole(id: string, data: Partial<Role>): Promise<ApiResponse<Role>> {
    return this.request(`/roles/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteRole(id: string): Promise<ApiResponse<null>> {
    return this.request(`/roles/${id}`, { method: "DELETE" });
  }

  // Reports
  async getSalesReport(params?: {
    dateFrom?: string;
    dateTo?: string;
    groupBy?: string;
  }): Promise<ApiResponse<SalesData[]>> {
    const searchParams = new URLSearchParams();
    if (params?.dateFrom) searchParams.set("dateFrom", params.dateFrom);
    if (params?.dateTo) searchParams.set("dateTo", params.dateTo);
    if (params?.groupBy) searchParams.set("groupBy", params.groupBy);
    const query = searchParams.toString();
    return this.request(`/reports/sales${query ? `?${query}` : ""}`);
  }

  async getRevenueReport(): Promise<ApiResponse<{ labels: string[]; data: number[] }>> {
    return this.request("/reports/revenue");
  }

  async getProductReport(): Promise<ApiResponse<{ labels: string[]; data: number[] }>> {
    return this.request("/reports/products");
  }

  async getCustomerReport(): Promise<ApiResponse<{ labels: string[]; data: number[] }>> {
    return this.request("/reports/customers");
  }

  // Notifications
  async getNotifications(): Promise<ApiResponse<{ notifications: Notification[]; total: number; unreadCount: number }>> {
    return this.request("/notifications");
  }

  async markNotificationRead(id: string): Promise<ApiResponse<null>> {
    return this.request(`/notifications/${id}/read`, { method: "PATCH" });
  }

  async markAllNotificationsRead(): Promise<ApiResponse<null>> {
    return this.request("/notifications/read-all", { method: "PATCH" });
  }

  // Settings
  async getSettings(): Promise<ApiResponse<Record<string, unknown>>> {
    return this.request("/settings");
  }

  // Global Search
  async globalSearch(query: string): Promise<ApiResponse<{ orders: any[]; products: any[]; customers: any[] }>> {
    return this.request(`/analytics/search?q=${encodeURIComponent(query)}`);
  }

  // Export
  async exportProducts(): Promise<string> {
    const token = this.token || (typeof window !== "undefined" ? localStorage.getItem("admin_token") : null);
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const response = await fetch(`${this.baseUrl}/analytics/export/products`, { headers });
    return response.text();
  }

  async exportCustomers(): Promise<string> {
    const token = this.token || (typeof window !== "undefined" ? localStorage.getItem("admin_token") : null);
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const response = await fetch(`${this.baseUrl}/analytics/export/customers`, { headers });
    return response.text();
  }

  async getSiteSettings(): Promise<ApiResponse<{ logo: any; footerText: string; announcement: string }>> {
    return this.request("/settings/public/site");
  }

  async updateSiteSetting(key: string, value: unknown): Promise<ApiResponse<any>> {
    return this.request(`/settings/${key}`, {
      method: "PUT",
      body: JSON.stringify({ value, group: "site" }),
    });
  }

  async updateSettings(items: { key: string; value: unknown; group?: string }[]): Promise<ApiResponse<null>> {
    return this.request("/settings", {
      method: "PUT",
      body: JSON.stringify(items),
    });
  }

  // Upload
  async uploadImage(file: File): Promise<{ url: string; filename: string; originalName: string; size: number; mimetype: string }> {
    const formData = new FormData();
    formData.append("file", file);
    const result = await this.uploadRequest<{ data: any }>("/upload/image", formData);
    return (result as any).data || result;
  }

  // CMS
  async getCMSPages(params?: { page?: number; pageSize?: number; search?: string; isPublished?: boolean }): Promise<ApiResponse<any>> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.pageSize) searchParams.set("limit", params.pageSize.toString());
    if (params?.search) searchParams.set("search", params.search);
    if (params?.isPublished !== undefined) searchParams.set("isPublished", String(params.isPublished));
    const query = searchParams.toString();
    return this.request(`/cms${query ? `?${query}` : ""}`);
  }

  async getCMSPage(id: string): Promise<ApiResponse<any>> {
    return this.request(`/cms/${id}`);
  }

  async createCMSPage(data: { title: string; slug?: string; content: string; excerpt?: string; isPublished?: boolean; metaTitle?: string; metaDescription?: string }): Promise<ApiResponse<any>> {
    return this.request("/cms", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateCMSPage(id: string, data: { title?: string; slug?: string; content?: string; excerpt?: string; isPublished?: boolean; metaTitle?: string; metaDescription?: string }): Promise<ApiResponse<any>> {
    return this.request(`/cms/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteCMSPage(id: string): Promise<ApiResponse<null>> {
    return this.request(`/cms/${id}`, { method: "DELETE" });
  }

  // Home Sliders
  async getSliders(): Promise<ApiResponse<any>> {
    return this.request("/settings/home_sliders");
  }

  async updateSliders(sliders: any[]): Promise<ApiResponse<any>> {
    return this.request("/settings/home_sliders", {
      method: "PUT",
      body: JSON.stringify({ value: sliders, group: "home" }),
    });
  }

  // Auth
  async login(email: string, password: string): Promise<ApiResponse<{ user: AdminUser; token: string; accessToken?: string }>> {
    return this.request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  }

  async getProfile(): Promise<ApiResponse<AdminUser>> {
    return this.request("/auth/profile");
  }

  async logout(): Promise<ApiResponse<null>> {
    return this.request("/auth/logout", { method: "POST" });
  }
}

export const api = new ApiClient(API_BASE_URL);
export default api;
