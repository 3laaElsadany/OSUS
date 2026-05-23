# OSUS Backend API Documentation

## 1. Project Overview

**OSUS Backend** is a robust RESTful API built with **NestJS**, designed to manage a comprehensive e-commerce and service platform. It supports features like user management, product catalog, ordering system, design requests, complaints, reservations, property units, and portfolio management.

### Technical Stack
- **Framework:** NestJS (Node.js)
- **Database:** MongoDB (via Mongoose)
- **Authentication:** JWT (JSON Web Tokens)
- **Documentation:** Swagger (OpenAPI)
- **Validation:** Class Validator & Class Transformer
- **Security:** Helmet, CORS, Rate Limiting (Throttler)

### Base URL
- **Local:** `http://localhost:3000` (Default)
- **Global Prefix:** `/api` (if configured)

---

## 2. Authentication & Security

### Authentication Strategy
The API uses **JWT Bearer Authentication**.
- **Login:** Users exchange credentials (email/password) for an `accessToken`.
- **Authorized Requests:** Include the token in the header:
  ```http
  Authorization: Bearer <your_access_token>
  ```

### Access Control
- **Roles:** `ADMIN`, `EMPLOYEE`, `USER`, `ENGINEER`.
- **User Role:** Regular `USER` role has **Zero Permissions** assigned in the system. They can only access public endpoints or authenticated endpoints that are open to all logged-in users (e.g., creating orders, managing their own profile/data).
- **Admin/Employee Roles:** Retain specific granular permissions (e.g., `CATALOG_CREATE`, `ORDER_READ_ALL`) enforced using `@RequirePermissions()`.

---

## 3. API Endpoints

### 3.1 Authentication & User Management

#### Login
- **Method:** `POST`
- **URL:** `/user/login`
- **Access:** Public
- **Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```
- **Response:**
  ```json
  {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
  ```

#### Register User
- **Method:** `POST`
- **URL:** `/user/register`
- **Access:** Public
- **Body:**
  ```json
  {
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "password": "password123",
    "phone": "+1234567890",
    "role": "USER"
  }
  ```

#### Get Profile
- **Method:** `GET`
- **URL:** `/user/:id`
- **Access:** Private (Authenticated)

---

### 3.2 Catalog & Shopping (Products, Categories, Reviews, Wishlist)

#### Products
- **Get All Products:** `GET /products` (Public) - Supports query params: `page`, `limit`, `category`, `minPrice`, `maxPrice`, `search`.
- **Get Product by ID:** `GET /products/:id` (Public)
- **Create Product:** `POST /products` (Admin/Permission: `CATALOG_CREATE`)
  ```json
  {
    "name": "Modern Sofa",
    "description": "High quality leather sofa",
    "price": 5000,
    "discountPrice": 4500,
    "category": "60d5ecb8b392d7001f4e3b5e",
    "stock": 10,
    "images": ["url1", "url2"],
    "attributes": { "color": "Blue" },
    "isFeatured": true
  }
  ```
- **Update Product:** `PATCH /products/:id` (Admin/Permission: `CATALOG_UPDATE`)
- **Delete Product:** `DELETE /products/:id` (Admin/Permission: `CATALOG_DELETE`)

#### Categories
- **Get All Categories:** `GET /categories` (Public)
- **Get Category by ID:** `GET /categories/:id` (Public)
- **Create Category:** `POST /categories` (Admin/Permission: `CATALOG_CREATE`)
  ```json
  {
    "name": "Furniture",
    "description": "All kinds of furniture",
    "image": "url_to_image"
  }
  ```
- **Update Category:** `PATCH /categories/:id` (Admin)
- **Delete Category:** `DELETE /categories/:id` (Admin)

#### Reviews
- **Get Reviews for Product:** `GET /reviews/product/:productId` (Public)
- **Add Review:** `POST /reviews` (Private - Authenticated User)
  ```json
  {
    "productId": "60d5...",
    "rating": 5,
    "comment": "Great product!",
    "images": ["url1"]
  }
  ```
- **Delete Review:** `DELETE /reviews/:id` (Owner/Admin)

#### Wishlist
- **Get My Wishlist:** `GET /wishlist` (Private - Authenticated User)
- **Toggle Item (Add/Remove):** `POST /wishlist/:productId` (Private - Authenticated User)
- **Remove Item:** `DELETE /wishlist/:productId` (Private - Authenticated User)

---

### 3.3 Orders & Cart

#### Cart
- **Get Cart:** `GET /cart` (Private)
- **Add to Cart:** `POST /cart` (Private)
  ```json
  {
    "productId": "60d5...",
    "quantity": 1
  }
  ```
- **Update Item Quantity:** `PATCH /cart/item/:itemId` (Private)
- **Remove Item:** `DELETE /cart/:productId` (Private)
- **Clear Cart:** `DELETE /cart` (Private)

#### Orders
- **Create Order:** `POST /orders` (Private)
  ```json
  {
    "shippingAddress": "123 Main St, Cairo, Egypt"
  }
  ```
- **Get My Orders:** `GET /orders` (Private)
- **Get Order by ID:** `GET /orders/:id` (Private)
- **Get All Orders:** `GET /orders/admin/all` (Admin/Permission: `ORDER_READ_ALL`)
- **Update Order Status:** `PATCH /orders/:id/status` (Admin/Permission: `ORDER_UPDATE_STATUS`)

---

### 3.4 Services & Bookings (Services, Reservations, Design Requests, Complaints)

#### Services
- **Get All Services:** `GET /services` (Public)
- **Get Service by ID:** `GET /services/:id` (Public)
- **Create Service:** `POST /services` (Admin/Permission: `SERVICE_CREATE`)
  ```json
  {
    "name": "Home Cleaning",
    "description": "Deep cleaning service",
    "duration": 120,
    "price": 500,
    "isActive": true
  }
  ```
- **Update Service:** `PATCH /services/:id` (Admin)
- **Delete Service:** `DELETE /services/:id` (Admin)

#### Reservations
- **Create Reservation:** `POST /reservations` (Private - Authenticated User)
  ```json
  {
    "serviceId": "60d5...",
    "clientName": "Ahmed Ali",
    "phone": "01012345678",
    "address": "Nasr City",
    "date": "2026-02-01",
    "startTime": "10:00"
  }
  ```
- **Get My Reservations:** `GET /reservations/my` (Private)
- **Get All Reservations:** `GET /reservations/admin` (Admin)
- **Get Reservation by ID:** `GET /reservations/:id` (Owner/Admin)
- **Update Reservation Status:** `PATCH /reservations/:id/status` (Admin)
- **Delete Reservation:** `DELETE /reservations/:id` (Admin)

#### Design Requests
- **Submit Request:** `POST /design-requests` (Private - Authenticated User)
  ```json
  {
    "serviceId": "60d5...",
    "description": "Modern interior design",
    "attachments": ["url1"],
    "budget": 50000
  }
  ```
- **Get My Requests:** `GET /design-requests/my-requests` (Private)
- **Get All Requests:** `GET /design-requests` (Admin)
- **Get Request by ID:** `GET /design-requests/:id` (Owner/Admin)
- **Update Status:** `PATCH /design-requests/:id/status` (Admin)
- **Delete Request:** `DELETE /design-requests/:id` (Admin)

#### Complaints
- **Create Complaint:** `POST /complaints` (Private - Authenticated User)
  ```json
  {
    "title": "Late Arrival",
    "message": "The team arrived 1 hour late",
    "type": "service"
  }
  ```
- **Get My Complaints:** `GET /complaints/my` (Private)
- **Get All Complaints:** `GET /complaints/admin` (Admin)
- **Get Complaint by ID:** `GET /complaints/:id` (Owner/Admin)
- **Update Status:** `PATCH /complaints/:id/status` (Admin)
- **Delete Complaint:** `DELETE /complaints/:id` (Admin)

---

### 3.5 Property Management (Units & Spaces)

#### Units
- **Get All Units:** `GET /units` (Public) - Supports filtering.
- **Get Unit by ID:** `GET /units/:id` (Public)
- **Create Unit:** `POST /units` (Private - Authenticated User)
  ```json
  {
    "name": "Luxury Apartment",
    "description": "3 Bedroom, 2 Bath",
    "type": "APARTMENT",
    "area": 150
  }
  ```
- **Update Unit:** `PATCH /units/:id` (Private - Owner)
- **Delete Unit:** `DELETE /units/:id` (Private - Owner)

#### Spaces
- **Get All Spaces:** `GET /spaces` (Public)
- **Get Space by ID:** `GET /spaces/:id` (Public)
- **Create Space:** `POST /spaces` (Private - Authenticated User)
  ```json
  {
    "name": "Living Room",
    "type": "LIVING_ROOM",
    "unitId": "60d5...",
    "area": 25
  }
  ```
- **Update Space:** `PATCH /spaces/:id` (Private - Owner)
- **Delete Space:** `DELETE /spaces/:id` (Private - Owner)

---

### 3.6 Portfolio (Our Works)

- **Get Projects:** `GET /portfolio` (Public)
- **Get Project by ID:** `GET /portfolio/:id` (Public)
- **Create Project:** `POST /portfolio` (Admin/Permission: `PORTFOLIO_CREATE`)
  ```json
  {
    "title": "Villa Renovation",
    "description": "Complete renovation",
    "images": ["url1", "url2"],
    "date": "2025-10-01"
  }
  ```
- **Update Project:** `PATCH /portfolio/:id` (Admin)
- **Delete Project:** `DELETE /portfolio/:id` (Admin)

---

### 3.7 Common & Utilities

#### Upload Files
- **Upload to Cloudinary:** `POST /upload/cloudinary` (Private)
  - **Content-Type:** `multipart/form-data`
  - **Body:** `files` (Array of files)

#### Health Check
- **Check Health:** `GET /health` (Public)
- **Ping:** `GET /health/ping` (Public)

#### Seed Database
- **Seed Data:** `POST /seed` (Public/Dev)
