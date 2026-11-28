<img src="./client/src/assets/essentials-favicon.png" alt="Essentials shopping bag logo" width="64">

# Essentials — E-commerce Portfolio Project

Essentials is a full-stack e-commerce application built with React, TypeScript, Node.js, Express, and PostgreSQL. It combines a product storefront with session-based authentication, customer reviews, and role-protected product editing.

**Status:** In development. The React storefront integrates with authentication, product listing, saved carts, reviews, and admin editing. Some product API handlers remain incomplete. Checkout and payments are not implemented.

## Storefront demos

### Saved cart and stock updates

Add a product to the cart, refresh to see the saved item, and remove it to release the reserved stock.

![Adding and removing a saved cart item](docs/demo/savecartstockupdates.gif)

### Posting and deleting a review

Open a product, post a review, and delete it from the same page.

![Posting and deleting a product review](docs/demo/postanddeletereview.gif)

### Editing a product as an admin

Open the product editor, change a product detail, and save the update.

![Editing the Bluetooth Speaker as an administrator](docs/demo/editproductasadmin.gif)

## Features

### React storefront

- Browse the catalog as a guest and view product images, prices, descriptions, and availability.
- Browse six products at a time with server-side pagination. The page number is stored in the URL so pages can be bookmarked or shared.
- Create an account from the login screen and go straight to the catalog. Login and logout use server-managed sessions.
- Sign in to load saved cart items and add or remove items in the storefront, with an item-count badge and stock checks.
- Read product reviews, submit one review per user per product, and delete your own review.
- Edit product names, prices, quantities, and descriptions as an administrator, with validation in the client and server.
- Use a Bootstrap-based interface with responsive layouts and custom CSS.

The storefront reads and writes the cart in PostgreSQL. Adding an item reserves stock, and deleting the cart row restores all units in that row. Refreshing restores the cart when the session is still active.

### Backend capabilities

- Account creation through `POST /signup`.
- Password hashing with bcrypt and parameterized SQL queries.
- PostgreSQL-backed sessions, regenerated on login and account creation.
- Server-side authorization for admin routes.
- JSON 404 responses for unknown backend routes.
- Database-backed cart endpoints for loading, adding, and removing items.
- Database constraints for unique usernames, nonnegative stock and prices, and one review per user per product.

## Architecture

```text
React client (TypeScript, React Router, Bootstrap)
    |
    | fetch requests through the Vite development proxy
    v
Express routes and middleware
    |
    v
Controllers → services / models → PostgreSQL
    |
    +-- express-session → connect-pg-simple → session table
```

The client manages navigation and UI state. Express handles authentication, authorization, validation, and data access through the `pg` connection pool. Both the client and backend use TypeScript, with shared product, review, and login types in `sharedTypes/`. Controllers use a mixture of services, models, and direct SQL queries.

The database contains `users`, `products`, `cart`, and `reviews`, plus the session store's `session` table. Cart rows belong to a user and product; reviews associate users with products.

```text
client/
  src/
    products/       Product listing, details, and admin editing
    cart/           Saved-cart loading and updates
    login/          Login form
    signup/         Account creation form
    pagination/     Catalog page navigation
    reviews/        Review display and submission
    layout/         Shared navigation, header, MessageBar, and footer
server/
  app.ts            Express entry point
  routes/           HTTP route definitions
  controllers/      Request handlers
  services/         Application logic
  models/           Database queries
  middleware/       Authorization and validation responses
  validators/       Input validation rules
  db/               Schema, sample products, and migrations
  lib/              Environment configuration and database pool
  tests/            JavaScript Jest tests
  types/            Backend request, database row, and session types
  public/           Product images
sharedTypes/        Types used by both the frontend and backend
```

## Technologies

| Area | Technologies |
| --- | --- |
| Frontend | React, TypeScript components, React Router, Vite |
| Styling | Bootstrap, custom CSS |
| Backend | Node.js, Express, TypeScript compiled to CommonJS |
| Database | PostgreSQL, `pg` |
| Authentication | bcrypt, express-session, connect-pg-simple |
| Validation | express-validator, client-side form checks |
| Testing | Jest, PostgreSQL-backed tests, mocked controller dependencies |

React renders the storefront; Express serves JSON endpoints and static product images. Server-side templates and flash-message middleware are no longer used.

## Local setup

### 1. Prerequisites and installation

Use Node.js **22.12 or newer**, npm, and a running PostgreSQL installation with the `psql` and `createdb` commands available. The PostgreSQL role you use must be able to create the development database and its tables.

The server and Vite support Node.js `^20.19.0 || >=22.12.0`. Node.js 22.12 or newer is recommended for local development.

```bash
git clone https://github.com/Developer-Dave1/ecommerce_store.git
cd ecommerce_store
npm ci --prefix server
npm ci --prefix client
cp server/.env.example server/.env
```

If you already have the repository locally, run the installation commands from its root.

### 2. Configure the server

Edit `server/.env` for your PostgreSQL connection. The application defaults to `ecommerce_store`, and Jest integration tests use the separate `ecommerce_store_test` database.

```dotenv
NODE_ENV=development
PORT=3000
HOST=localhost
PGHOST=localhost
PGPORT=5432
PGDATABASE=ecommerce_store
# Set these if your local PostgreSQL connection requires them:
# PGUSER=your_postgres_role
# PGPASSWORD=your_postgres_password
# SECRET=replace_with_a_long_random_value
```

Without `PGUSER` or `PGPASSWORD`, the driver uses local connection defaults. Without `SECRET`, development uses a temporary random secret and existing sessions become invalid after a server restart. A secret is required when `NODE_ENV=production`.

The commands below use PostgreSQL CLI connection defaults. Supply `-h localhost -U your_postgres_role` if your local authentication requires them. `psql` does not automatically read `server/.env`.

### 3. Create the database and load sample products

**Existing installations:** if you previously used `ecommerce_test` for application data, stop the backend and other connections to that database, then rename it once:

```bash
psql -v ON_ERROR_STOP=1 -d postgres -c "ALTER DATABASE ecommerce_test RENAME TO ecommerce_store;"
```

This preserves existing tables and data. Set `PGDATABASE=ecommerce_store` in any existing `server/.env`, then restart the backend. If your database has already been renamed, skip this command. Existing installations should skip the fresh-database commands below.

**Fresh installations:** create and initialize the application database as follows.

Run these commands from the repository root against a **new, empty database**:

```bash
createdb ecommerce_store
psql -v ON_ERROR_STOP=1 -d ecommerce_store -f server/db/schema.sql
psql -v ON_ERROR_STOP=1 -d ecommerce_store -f server/db/seed.sql
```

`schema.sql` creates all application tables, including the PostgreSQL session table and its expiration index. The seed adds 20 sample products, including an out-of-stock item, and two labeled demo reviews per product. On an existing database, rerun just the seed command to add missing sample products and demo reviews while preserving existing prices, descriptions, and inventory.

The fresh schema already includes `users.is_admin`. The migration in `server/db/migrations/` adds it to existing databases that lack the field.

### 4. Start the backend

In one terminal:

```bash
cd server
npm start
```

`npm start` compiles the backend and runs the generated entry point at `server/dist/server/app.js`. The backend listens on port `3000` by default.

### 5. Start the frontend

From the repository root in a separate terminal:

```bash
cd client
npm run dev
```

Open the URL printed by Vite, usually `http://localhost:5173`. The catalog opens in guest mode. To create a regular account, choose **Login**, then **Sign up**. After signup, the app signs you in and returns you to the catalog.

Keep both servers running. Vite proxies `/login`, `/signup`, `/session`, `/logout`, `/products`, `/admin`, and `/images` to `http://localhost:3000`. It forwards `/api/cart` to Express as `/cart`.

If you change the backend port, update the proxy targets in `client/vite.config.js` as well.

## Admin editing demo

1. Create a local account named `demo` through **Login → Sign up**.
2. From a terminal, promote the local account.

   ```bash
   psql -d ecommerce_store -c "UPDATE users SET is_admin = TRUE WHERE username = 'demo';"
   ```

3. Log out and log back in to refresh the session role.
4. Open a product, choose **Edit product**, change a field, and save. The product details update and the shared MessageBar shows **Product updated successfully.**

Express checks the session’s admin role and validates the update before saving it to PostgreSQL. A regular account cannot save edits through the admin endpoint.

## Testing and development commands

| Directory | Command | Purpose |
| --- | --- | --- |
| `client/` | `npm run dev` | Start the Vite development server |
| `client/` | `npm run build` | Bundle the client for production |
| `client/` | `npm run preview` | Preview the client bundle locally |
| `client/` | `npm run lint` | Run the existing ESLint configuration |
| `server/` | `npm start` | Build the backend and start Express |
| `server/` | `npm run build` | Compile the backend to JavaScript |
| `server/` | `npm run typecheck` | Check backend types without writing build output |
| `server/` | `npx --no-install jest --runInBand` | Run the existing backend tests sequentially |

Jest integration tests use the dedicated **`ecommerce_store_test`** database. Several suites truncate tables with `CASCADE` and insert fresh fixtures before each test. The test connection uses the standard PostgreSQL connection environment variables for host, port, and credentials, with the database name fixed. Run suites sequentially because they share database tables.

From `server/`, create and initialize the database once:

```bash
createdb ecommerce_store_test
psql -X -1 -v ON_ERROR_STOP=1 -d ecommerce_store_test -f db/schema.sql
```

The Jest suites are written in JavaScript and import the compiled backend. Build the backend before running them:

```bash
npm run build
npx --no-install jest --runInBand
```

No frontend or end-to-end test suite is configured.

The client build does not run TypeScript type checking, and the current ESLint configuration targets JavaScript/JSX files rather than TypeScript/TSX files.
