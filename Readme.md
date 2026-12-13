# 🛒 E-Commerce RESTful Backend API

A modular **E-Commerce RESTful Backend API** built using **Node.js, Express.js, and MongoDB**. It provides JWT authentication with HTTP-only cookies, database-verified Role-Based Access Control (RBAC), dynamic product catalog querying, persistent shopping carts with server-side price computation, and **ACID transaction-backed atomic inventory management**.

- **Live Base URL:** [https://ecommerce-backend27.onrender.com](https://ecommerce-backend27.onrender.com)
- **Live Products Endpoint:** https://ecommerce-backend27.onrender.com/api/v1/products
- **GitHub Repository:** [https://github.com/Rohit270406/Rohit-Backend](https://github.com/Rohit270406/Rohit-Backend)

---

## 🚀 Key Features

### 1. Authentication & Role-Based Access Control (RBAC)
- User registration and login with `bcrypt` password hashing via Mongoose `pre("save")` hooks.
- JWT authentication delivered through HTTP-only cookies with `Authorization: Bearer <token>` header fallback.
- Protected routes guarded by `verifyJWT` middleware.
- Database-verified `isAdmin` middleware (checks live user role in MongoDB rather than trusting token claims blindly).

### 2. Product Catalog & Query Engine
- Complete CRUD operations for product management (Admin-restricted writes, public reads).
- Case-insensitive keyword search using MongoDB `$regex` (`search` query parameter).
- Category-based filtering and price range filtering (`minPrice` / `maxPrice` using `$gte` and `$lte`).
- Offset-based pagination using `page` and `limit` query parameters.

### 3. Persistent Shopping Cart
- User-specific persistent shopping carts stored in MongoDB.
- Add products, update item quantities, and remove individual items.
- Server-side cart total calculation using authoritative database prices to prevent client-side price tampering.

### 4. Atomic Order Processing & Inventory Management
- Checkout directly from the authenticated user's cart with item name and price snapshotting.
- **Zero-Oversell Concurrency Control:** Uses MongoDB multi-document ACID transactions (`mongoose.startSession()`) combined with atomic conditional updates (`stock: { $gte: quantity }` + `$inc`) so simultaneous orders cannot drive stock negative.
- Automatic cart reset upon successful order commit and full rollback on failure.
- Personal order history for users and global order tracking + status lifecycle management for admins.

---

## 🛠️ Tech Stack

| Category | Technologies |
| :--- | :--- |
| **Runtime** | Node.js (ES Modules) |
| **Framework** | Express.js |
| **Database** | MongoDB Atlas |
| **ODM** | Mongoose (with ACID Sessions/Transactions) |
| **Authentication** | JSON Web Token (JWT), bcrypt, cookie-parser |
| **Security & Middleware** | CORS (Origin allowlist + credentials), 16kb JSON payload cap |
| **Deployment** | Render |

---

## 📂 Project Architecture

```text
Rohit-Backend/
│
├── src/
│   ├── controllers/
│   │   ├── user.controller.js      # User registration, login & logout logic
│   │   ├── product.controller.js   # Product CRUD, search, filter & pagination
│   │   ├── cart.controller.js      # Persistent cart operations & server-side totals
│   │   └── order.controller.js     # Transactional order placement & status updates
│   │
│   ├── db/
│   │   └── index.js                # MongoDB Atlas connection setup
│   │
│   ├── middlewares/
│   │   └── auth.middleware.js      # JWT verification & DB-backed Admin check
│   │
│   ├── models/
│   │   ├── user.model.js           # User schema, password hooks & JWT methods
│   │   ├── product.model.js        # Product schema & stock tracking
│   │   ├── cart.model.js           # User cart schema
│   │   └── order.model.js          # Order schema with snapshotted line items
│   │
│   ├── routes/
│   │   ├── user.routes.js          # /api/v1/users routes
│   │   ├── product.routes.js       # /api/v1/products routes
│   │   ├── cart.routes.js          # /api/v1/cart routes
│   │   └── order.routes.js         # /api/v1/orders routes
│   │
│   ├── app.js                      # Express middleware pipeline & route mounting
│   ├── constants.js                # Application constants (DB_NAME)
│   └── index.js                    # Environment config & server entry point
│
├── .env.sample
├── .gitignore
├── .prettierrc
├── .prettierignore
├── package.json
└── README.md
```

---

## 📚 API Documentation

**Base URL:** `https://ecommerce-backend27.onrender.com`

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
| `POST` | `/logout` | Protected | Clear authentication cookies and invalidate session tokens. |

### 3. Products
**Base Path:** `/api/v1/products`

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Retrieve products with search, filtering, and pagination. |
| `GET` | `/:id` | Public | Retrieve details of a specific product by MongoDB ID. |
| `POST` | `/` | Admin | Create a new product. |
| `PATCH` | `/:id` | Admin | Update product details or stock quantity. |
| `DELETE` | `/:id` | Admin | Delete a product. |

**Supported Query Parameters (`GET /api/v1/products`):**

| Parameter | Description |
| :--- | :--- |
| `search` | Case-insensitive keyword search on product fields. |
| `category` | Filter products by category. |
| `minPrice` | Minimum product price (`$gte`). |
| `maxPrice` | Maximum product price (`$lte`). |
| `page` | Page number for pagination (default: `1`). |
| `limit` | Number of items per page (default: `10`). |

**Example Request:**
```http
GET /api/v1/products?search=phone&category=electronics&minPrice=1000&maxPrice=50000&page=1&limit=10
```

### 4. Shopping Cart
**Base Path:** `/api/v1/cart`

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Protected | Retrieve the current user's cart with server-calculated totals. |
| `POST` | `/` | Protected | Add a product to the cart. |
| `PATCH` | `/item/:productId` | Protected | Update the quantity of a specific cart item. |
| `DELETE` | `/item/:productId` | Protected | Remove a specific product from the cart. |

### 5. Orders
**Base Path:** `/api/v1/orders`

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/` | Protected | Place an order atomically from cart items and decrement stock. |
| `GET` | `/my-orders` | Protected | Retrieve the authenticated user's order history. |
| `GET` | `/` | Admin | Retrieve all orders across all users. |
| `PATCH` | `/:id/status` | Admin | Update the fulfillment status of an order. |

**Supported Order Statuses:** `PENDING`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`

---

## ⚙️ Local Setup & Installation

### Step 1: Clone the Repository
```bash
git clone [https://github.com/Rohit270406/Rohit-Backend.git](https://github.com/Rohit270406/Rohit-Backend.git)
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
> - Replace placeholder values with your actual MongoDB Atlas connection string and cryptographically strong JWT secrets.
> - Never commit `.env` to version control.
> - In production, set `CORS_ORIGIN` to your exact frontend domain(s) (comma-separated if multiple) so browser cookies work across origins.

### Step 4: Start the Server
```bash
npm start
```

The server will start at `http://localhost:8000`.

---

## 🔐 Access Control Summary

| Access Level | Permissions |
| :--- | :--- |
| **Public** | Health check, user registration/login, product listing, and product details. |
| **Protected** | Logout, persistent shopping cart management, order placement, and personal order history (`/my-orders`). |
| **Admin** | Product creation/updates/deletion, viewing all platform orders, and updating order statuses. |

---

## 👨‍💻 Author

**Rohit Roy**
- **GitHub:** [@Rohit270406](https://github.com/Rohit270406)

---

⭐ If you find this project useful, consider giving the repository a star!
