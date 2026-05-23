# OSUS Backend Project

## Project Overview

OSUS Backend is the server-side application for the OSUS platform, a home finishes and budgeting solution built on NestJS. It provides a robust API for managing users, product catalogs, orders, reservations, design requests, reviews, complaints, media uploads, and more.

The backend is intended to support a rich marketplace experience with business logic for both e-commerce and service-based workflows. It exposes REST endpoints, authorization flows, validation, and monitoring to ensure a consistent developer and operator experience.

## What This Project Does

This backend provides the following capabilities:

- Authentication and authorization with JWT tokens
- Role-based access control for admin, vendor, and customer actions
- User registration, login, profile management, and password hashing
- Product catalog management including categories, subcategories, units, and spaces
- Shopping cart lifecycle and order checkout processing
- Reservation and scheduling for services or consultations
- Design request intake and workflow handling
- Review, rating, and feedback management
- Complaint submission and customer support tracking
- Promotional banners, coupon code support, and marketing content
- File upload support with optional Cloudinary image handling
- Email notifications and contact form handling
- Health checks and rate limiting for production readiness
- Optional 3D generation API integration for product/room rendering

## Technical Stack

- NestJS 11
- TypeScript
- MongoDB with Mongoose
- Passport and `passport-jwt` for authentication
- `class-validator` and `class-transformer` for DTO validation
- Winston logging with daily rotation
- Swagger/OpenAPI documentation
- Rate limiting via NestJS Throttler
- Environment config validation with Joi

## Architecture and Core Modules

The application uses a modular NestJS architecture. The main modules include:

- `AuthModule` - JWT authentication, token lifecycle, protected routes
- `UserModule` - user registration, login, profile and role management
- `CatalogModule` - product, category, subcategory, and catalog metadata
- `CartModule` - add/remove items, cart persistence, summary logic
- `OrderModule` - order creation, status updates, payment/reservation links
- `ReviewModule` - review creation, retrieval, product ratings
- `ReservationsModule` - appointment and reservation workflow
- `ComplaintsModule` - customer complaint logging and handling
- `CouponModule` - coupon code validation and discount application
- `BannerModule` - promotional banner content management
- `EmailModule` - outgoing email sending and templates
- `ContactModule` - inbound contact form submission
- `DesignRequestModule` - design order intake and processing
- `ServicesModule` - service listings and related offerings
- `PortfolioModule` - portfolio management for design/projects
- `UploadModule` - file upload handling and storage orchestration
- `CloudinaryModule` - Cloudinary media integration support
- `ThreeDModule` - integration with external 3D generation API
- `HealthModule` - health checks and application readiness probes

Additional feature modules:

- `UnitModule`, `SpaceModule`, `TipModule`, `VideoModule`, `AddressModule`

## Environment Variables

The backend uses `.env` configuration with validation via Joi. The most important variables are:

- `NODE_ENV` - `development`, `production`, or `test`
- `PORT` - application port
- `API_PREFIX` - API route prefix
- `MONGO_URI` - MongoDB connection string (required)
- `MONGO_DB_NAME` - optional database name
- `JWT_SECRET` - JWT signing secret (required, min 32 characters)
- `JWT_EXPIRES_IN` - token lifetime
- `CORS_ORIGINS` - allowed CORS origins (comma-separated list)
- `RATE_LIMIT_TTL` - rate limit window seconds
- `RATE_LIMIT_MAX` - max requests per window
- `LOG_LEVEL` - logger verbosity (`error`, `warn`, `info`, `debug`)
- `LOG_DIR` - log output directory
- `SWAGGER_ENABLED` - enable Swagger docs
- `APP_NAME` - application display name
- `EMAIL_USER` - outgoing email user
- `EMAIL_PASS` - outgoing email password
- `CLOUDINARY_CLOUD_NAME` - Cloudinary cloud name
- `CLOUDINARY_API_KEY` - Cloudinary API key
- `CLOUDINARY_API_SECRET` - Cloudinary API secret
- `GOOGLE_CLIENT_ID` - Google OAuth client ID
- `GOOGLE_CLIENT_SECRET` - Google OAuth client secret
- `GOOGLE_CALLBACK_URL` - Google OAuth callback URL

### Example `.env`

```env
NODE_ENV=development
PORT=3005
API_PREFIX=api
MONGO_URI=mongodb://admin:admin123@localhost:27018/osus_db?authSource=admin
MONGO_DB_NAME=osus_db
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-min-32-chars
JWT_EXPIRES_IN=24h
CORS_ORIGINS=http://localhost:3000,http://localhost:3005,http://localhost:5173
RATE_LIMIT_TTL=60
RATE_LIMIT_MAX=100
LOG_LEVEL=debug
LOG_DIR=logs
SWAGGER_ENABLED=true
APP_NAME=OSUS API
EMAIL_USER="test@gmail.com"
EMAIL_PASS="1acd 1e2b 13es ffv3"
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:3005/api/user/google/callback
```

## Getting Started

### Install Dependencies

```bash
npm install
```

### Run Locally

```bash
npm run start:dev
```

The app will start on the configured `PORT` and load all modules, configuration, and guards.

### Build for Production

```bash
npm run build
```

### Run Production Build

```bash
npm run start:prod
```

### Run Seed Script

Seed initial data into the database using:

```bash
npm run seed
```

or, after building:

```bash
npm run seed:prod
```

## Scripts

- `npm run start` - start NestJS in normal mode
- `npm run start:dev` - start in watch mode for development
- `npm run start:debug` - start in debug mode
- `npm run build` - compile TypeScript
- `npm run lint` - lint source files
- `npm run test` - run Jest tests
- `npm run test:e2e` - run end-to-end tests
- `npm run format` - run Prettier
- `npm run seed` - execute seed script using ts-node

## API Documentation

Swagger documentation is available when `SWAGGER_ENABLED=true` and can be accessed at the configured Swagger route. This provides interactive API docs for controllers and DTOs.

## Key Design Details

- Global configuration is loaded from `.env` via `@nestjs/config` and validated with a Joi schema.
- `ThrottlerGuard` is registered globally to protect endpoints from abuse.
- `LoggerModule` centralizes logging configuration using Winston.
- MongoDB integration is handled through `@nestjs/mongoose` and Mongoose schemas.
- Upload handling supports multipart file uploads and can integrate with Cloudinary.
- The codebase is organized around feature modules to keep responsibilities isolated and maintainable.

## Folder Structure

- `src/` – application source code
- `src/app.module.ts` – root application module
- `src/main.ts` – app bootstrap entry point
- `src/config/` – config schema and validation
- `src/database/` – database connection, seed logic, seed modules
- `src/common/` – shared utilities, guards, interceptors, logger, upload, cloudinary, middleware
- `src/auth/` – auth controllers, services, strategies, guards
- `src/user/` – user-related routes and services
- `src/catalog/` – catalog, categories, products, subcategories
- `src/order/` – orders and checkout process
- `src/cart/` – shopping cart operations
- `src/reservations/` – reservation booking logic
- `src/review/` – reviews and ratings
- `src/complaints/` – complaint handling
- `src/email/` – email sending logic
- `src/contact/` – contact form handling
- `test/` – tests and E2E definitions

## Notes

This project is a NestJS backend for OSUS, built to be modular and easy to extend.
