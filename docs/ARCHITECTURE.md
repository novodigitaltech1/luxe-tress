# Luxe Tress - Architecture Documentation

## Overview

Luxe Tress is an enterprise-grade eCommerce platform built with a modern microservices-inspired monorepo architecture. It's designed to handle 100,000+ products with scalability, security, and performance in mind.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15, React 19, TypeScript, TailwindCSS, Shadcn UI |
| Admin Panel | Next.js 15, React 19, TypeScript, Recharts, Shadcn UI |
| Backend API | NestJS, TypeScript, Prisma ORM |
| Database | PostgreSQL 16 |
| Cache | Redis 7 |
| Storage | AWS S3 / Cloudflare R2 |
| Container | Docker, Docker Compose |
| Reverse Proxy | Nginx |

## Project Structure

```
luxe-tress/
├── frontend/          # Customer-facing Next.js app (port 3000)
├── admin/             # Admin dashboard Next.js app (port 3002)
├── backend/           # NestJS API server (port 3001)
├── shared/            # Shared types, enums, utilities
├── database/          # Database utilities and scripts
├── docker/            # Docker configuration files
├── docs/              # Documentation
├── scripts/           # Setup and utility scripts
├── package.json       # Root monorepo package
├── tsconfig.base.json # Shared TypeScript config
├── .eslintrc.json     # Shared ESLint config
├── .prettierrc        # Shared Prettier config
└── .gitignore
```

## Architecture Principles

### Clean Architecture
- **Presentation Layer**: Next.js apps (frontend + admin)
- **Application Layer**: NestJS controllers and services
- **Domain Layer**: Prisma models and shared types
- **Infrastructure Layer**: Database, Redis, S3, Email

### Domain-Driven Design
Each business domain is encapsulated in its own NestJS module:
- Auth (Authentication & Authorization)
- Products (Product Management)
- Categories (Category Management)
- Orders (Order Processing)
- Customers (Customer Management)
- Reviews (Review System)
- Coupons (Discount System)
- FlashSales (Flash Sale Management)
- GiftCards (Gift Card System)
- Blogs (Content Management)
- Media (File Management)
- Settings (System Configuration)
- Shipping (Shipping Management)
- Taxes (Tax Configuration)
- Payment (Payment Processing)
- Email (Email Service)
- Search (Search Engine)
- Analytics (Analytics & Reports)
- And more...

### SOLID Principles
- **Single Responsibility**: Each service handles one domain
- **Open/Closed**: Plugin-based payment system
- **Liskov Substitution**: Interface-based design
- **Interface Segregation**: Small, focused interfaces
- **Dependency Inversion**: NestJS DI container

## Database Schema

### Core Models
- **User**: Authentication, roles, profiles
- **Product**: Products with variants, images, inventory
- **Category**: Hierarchical categories
- **Brand**: Brand management
- **Order**: Order processing with items, payments, shipments
- **Review**: Product reviews with moderation
- **Coupon**: Discount codes with various types
- **Blog**: Blog posts with SEO
- **Setting**: System settings (key-value store)

### Key Relationships
- User → Orders, Reviews, Wishlist, Cart, Addresses
- Product → Variants, Images, Inventory, Reviews, OrderItems
- Category → Products (hierarchical with parent/child)
- Brand → Products
- Order → OrderItems, Payments, Shipments

## Authentication Flow

1. User registers/logs in via `/api/v1/auth/login`
2. Server generates JWT access token (15min) + refresh token (7 days)
3. Access token sent in `Authorization: Bearer <token>` header
4. Refresh token stored in Redis for session management
5. On token expiry, client calls `/api/v1/auth/refresh` with refresh token
6. New access token issued, old refresh token invalidated

## API Design

### RESTful Endpoints
- `GET /api/v1/products` - List products
- `GET /api/v1/products/:id` - Get product
- `POST /api/v1/products` - Create product (admin)
- `PUT /api/v1/products/:id` - Update product (admin)
- `DELETE /api/v1/products/:id` - Delete product (admin)

### Response Format
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Success",
  "data": { ... },
  "meta": {
    "total": 100,
    "page": 1,
    "limit": 20,
    "totalPages": 5,
    "hasNextPage": true,
    "hasPreviousPage": false
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Caching Strategy

- **Redis** for session management, API cache, search cache
- **TTL-based caching** with different expiry times:
  - Short: 60 seconds (frequently changing data)
  - Medium: 300 seconds (product listings)
  - Long: 3600 seconds (categories, brands)
  - Day: 86400 seconds (settings)
- **Cache invalidation** on data mutations

## Security Measures

- JWT with short expiry (15 minutes)
- Refresh token rotation
- Password hashing with bcrypt (12 rounds)
- Rate limiting (100 requests/minute)
- CORS configuration
- Helmet security headers
- Input validation with class-validator
- SQL injection protection via Prisma ORM
- XSS protection via Helmet
- CSRF protection

## Performance Optimizations

- **SSR/SSG** for Next.js pages
- **Image optimization** with Next.js Image component
- **Code splitting** via dynamic imports
- **Redis caching** for database queries
- **Compression** via Nginx
- **CDN-ready** static assets
- **Database indexing** on frequently queried fields
- **Connection pooling** via Prisma

## Deployment

### Development
```bash
# Start infrastructure
docker-compose -f docker/docker-compose.dev.yml up -d

# Run migrations
cd backend && npx prisma migrate dev

# Seed database
cd backend && npx prisma db seed

# Start all services
npm run dev
```

### Production
```bash
# Build and start
docker-compose -f docker/docker-compose.yml up -d
```

## Environment Variables

See `.env.example` in the backend directory for all required environment variables.

## Testing

### Backend Tests
```bash
cd backend
npm run test          # Unit tests
npm run test:e2e      # E2E tests
npm run test:cov      # Coverage
```

### Linting
```bash
npm run lint          # All projects
npm run format        # Format code
```
