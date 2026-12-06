# 🛒 E-Commerce RESTful Backend API

A production-ready, modular **E-Commerce RESTful Backend API** built using **Node.js, Express.js, and MongoDB**. It provides secure dual-token JWT authentication, Role-Based Access Control (RBAC), dynamic product catalog querying, persistent shopping carts with server-side price computation, and atomic inventory-managed order processing.

- **Live Base URL:** [https://ecommerce-backend27.onrender.com](https://ecommerce-backend27.onrender.com)
- **Health Check:** [https://ecommerce-backend27.onrender.com](https://ecommerce-backend27.onrender.com)
- **GitHub Repository:** [https://github.com/Rohit270406/Rohit-Backend](https://github.com/Rohit270406/Rohit-Backend)

---

## 🚀 Key Features

### 1. Authentication & Authorization (RBAC)
- User registration and login with `bcrypt` password hashing using Mongoose `pre("save")` hooks.
- Dual-token JWT authentication using Access Tokens and Refresh Tokens.
- Secure token delivery through HTTP-only cookies.
- Authorization header fallback using `Bearer` tokens.
- Protected routes using `verifyJWT` middleware.
- Admin-only access using `isAdmin` middleware.
- Role-based permissions for regular users and administrators.

### 2. Product Catalog & Query Engine
- Complete CRUD operations for product management.
- Bulk product creation for administrators.
- Case-insensitive keyword search using MongoDB `$regex`.
- Category-based filtering.
- Minimum and maximum price filtering using `$gte` and `$lte`.
- Pagination using `page` and `limit` query parameters.

### 3. Persistent Shopping Cart
- User-specific persistent shopping carts.
- Add products and update item quantities.
- Remove individual products or clear the entire cart.
- Server-side bill calculation using authoritative database prices.
- Protection against client-side price manipulation.

### 4. Order Processing & Inventory Management
- Place orders directly from the shopping cart.
- Pre-order stock validation to prevent overselling.
- Atomic inventory deduction using MongoDB's `$inc` operator.
- Automatic cart reset after successful order placement.
- Order history tracking for authenticated users.
- Order status management by administrators.

---

## 🛠️ Tech Stack

| Category | Technologies |
| :--- | :--- |
| **Runtime** | Node.js |
| **Backend Framework** | Express.js |
| **Database** | MongoDB Atlas |
| **ODM** | Mongoose |
| **Authentication** | JSON Web Token (JWT) |
| **Password Security** | bcrypt |
| **Middleware** | cookie-parser, cors |
| **Deployment** | Render |
| **Database Hosting** | MongoDB Atlas |

---

## 📂 Project Architecture

```text
Rohit-Backend/
│
├── src/
│   ├── controllers/
│   │   ├── user.controller.js      # User auth & profile logic
│   │   ├── product.controller.js   # Product CRUD & query engine
│   │   ├── cart.controller.js      # Shopping cart operations
│   │   └── order.controller.js     # Order placement & stock deduction
│   │
│   ├── db/
│   │   └── index.js                # MongoDB connection setup
│   │
│   ├── middlewares/
│   │   └── auth.middleware.js      # JWT verification & Admin authorization
│   │
│   ├── models/
│   │   ├── user.model.js           # User schema & password hooks
│   │   ├── product.model.js        # Product schema
│   │   ├── cart.model.js           # Cart schema
│   │   └── order.model.js          # Order schema
│   │
│   ├── routes/
│   │   └── *.routes.js             # Express route definitions
│   │
│   ├── utils/
│   │   ├── ApiResponse.js          # Standardized API responses
│   │   ├── ApiError.js             # Custom error handlers
│   │   └── asyncHandler.js         # Async error wrappers
│   │
│   ├── app.js
│   └── index.js
│
├── .env.sample
├── .gitignore
└── package.json
```

---

## 📚 API Documentation

**Base URL:** https://ecommerce-backend27.onrender.com

### 1. Health Check
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Check server health and API version. |

### 2. Authentication & Users
**Base Path:** `/api/v1/users`

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/register` | Public | Register a new user account. |
| `POST` | `/login` | Public | Authenticate a user and set HTTP-only JWT cookies. |
| `POST` | `/logout` | Protected | Clear authentication cookies and invalidate the refresh token. |
| `POST` | `/refresh-token` | Public | Generate a new access token using a valid refresh token. |
| `GET` | `/me` | Protected | Retrieve the currently authenticated user's profile. |

### 3. Products
**Base Path:** `/api/v1/products`

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Retrieve products with filtering, searching, and pagination. |
| `GET` | `/:id` | Public | Retrieve details of a specific product. |
| `POST` | `/` | Admin | Create a new product. |
| `POST` | `/bulk` | Admin | Insert multiple products in a single request. |
| `PATCH` | `/:id` | Admin | Update product details or stock quantity. |
| `DELETE` | `/:id` | Admin | Delete a product. |

**Supported Query Parameters:**

| Parameter | Description |
| :--- | :--- |
| `keyword` | Search products by keyword. |
| `category` | Filter products by category. |
| `minPrice` | Set the minimum price. |
| `maxPrice` | Set the maximum price. |
| `page` | Specify the page number. |
| `limit` | Set the number of products per page. |

**Example Request:**
```http
GET /api/v1/products?keyword=phone&category=electronics&minPrice=1000&maxPrice=50000&page=1&limit=10
```

### 4. Shopping Cart
**Base Path:** `/api/v1/cart`

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Protected | Retrieve the current user's cart with a server-calculated total. |
| `POST` | `/` | Protected | Add a product or update its quantity. |
| `DELETE` | `/:productId` | Protected | Remove a specific product from the cart. |
| `DELETE` | `/` | Protected | Clear all items from the cart. |

### 5. Orders
**Base Path:** `/api/v1/orders`

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/` | Protected | Place an order using cart items and deduct product stock. |
| `GET` | `/` | Protected | Retrieve the authenticated user's order history. |
| `GET` | `/:id` | Protected | Retrieve details of a specific order. |
| `PATCH` | `/:id/status` | Admin | Update the status of an order. |

**Supported Order Statuses:** `PENDING`, `SHIPPED`, `DELIVERED`, `CANCELLED`

---

## ⚙️ Local Setup & Installation

### Step 1: Clone the Repository
```bash
git clone https://github.com/Rohit270406/Rohit-Backend.git
cd Rohit-Backend
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Configure Environment Variables
Create a `.env` file in the root directory using `.env.sample` as a reference:

```env
PORT=8000
MONGODB_URI=your_mongodb_atlas_connection_string
ACCESS_TOKEN_SECRET=your_access_token_secret
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRY=10d
CORS_ORIGIN=*
```

> **Important:**
> - Replace placeholder values with your actual MongoDB connection string and secure JWT secrets.
> - Never commit your `.env` file or expose your credentials publicly.
> - Configure `CORS_ORIGIN` according to your frontend application's origin in production.

### Step 4: Start the Server
```bash
npm start
```

The server will start at `http://localhost:8000`.

---

## 🔐 Access Control

The API implements Role-Based Access Control (RBAC) to protect sensitive operations.

| Access Level | Permissions |
| :--- | :--- |
| **Public** | User registration, login, product listing, and product details. |
| **Protected** | User profile, shopping cart, and order operations. |
| **Admin** | Product management, bulk product creation, and order status management. |

> *Note: Protected routes require valid authentication, while admin routes additionally require administrator privileges.*

---

## 🌐 Live Deployment

The backend is deployed on Render, with MongoDB Atlas as its database provider.

- **Live API:** [https://ecommerce-backend27.onrender.com](https://ecommerce-backend27.onrender.com)
- **Health Check:** [https://ecommerce-backend27.onrender.com](https://ecommerce-backend27.onrender.com)
- **Source Code:** [https://github.com/Rohit270406/Rohit-Backend](https://github.com/Rohit270406/Rohit-Backend)

---

## 👨‍💻 Author

**Rohit Roy**
- **GitHub:** [@Rohit270406](https://github.com/Rohit270406)

---

⭐ If you find this project useful, consider giving the repository a star!
