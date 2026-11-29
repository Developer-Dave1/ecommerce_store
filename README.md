![Essentials storefront on a laptop, with an overview of the app’s features and technology stack](docs/essentials_thumbnail.png)

# Essentials — E-commerce Portfolio Project

Essentials is a full-stack e-commerce application built with React, TypeScript, Node.js, Express, and PostgreSQL. It combines a product storefront with session-based authentication, customer reviews, and role-protected product editing.

**Project scope:** Browse the catalog, create an account, save a cart, write reviews, and edit products as an administrator. Checkout and payments are outside the current scope.

[Run Essentials locally](#local-setup) · [Try admin editing](#admin-editing-demo) · [View the storefront API](#storefront-api)

## Storefront demos

### Saved cart and stock updates

Add a product to the cart and watch the available stock drop. Open the saved cart, then remove the item to release the reserved stock.

![Adding and removing a saved cart item](docs/demo/savecartstockupdates.gif)

### Posting and deleting a review

Sign in as a customer, post a review on a product page, and delete it from the same page.

![Posting and deleting a product review](docs/demo/postanddeletereview.gif)

### Editing a product as an admin

Sign in as an admin, open the product editor, and save a change to the product.

![Signing in as an administrator and updating a product](docs/demo/editproductasadmin.gif)

## Features

- **Catalog:** Browse as a guest, open product details, and share catalog pages using the page number in the URL.
- **Accounts:** Sign up and sign in with PostgreSQL-backed sessions and bcrypt-hashed passwords.
- **Saved cart:** Adding a product reserves stock. Removing a cart row restores all units in that row. Refreshing restores the cart while the session is active.
- **Reviews:** Read reviews as a guest. Signed-in users can post one review per product and delete their own review.
- **Admin editing:** Update product names, prices, quantities, and descriptions. Express enforces the admin role and validates updates before saving them.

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

The PostgreSQL schema defines users, products, carts, reviews, and sessions. The React client uses React Router, Bootstrap, and custom CSS. Jest covers backend code with mocked controller dependencies and PostgreSQL-backed tests.

| Directory | Purpose |
| --- | --- |
| `client/src/` | Storefront, account forms, cart, reviews, and admin editor |
| `server/` | Express routes, controllers, services, models, and validation |
| `server/db/` | PostgreSQL schema, sample data, and migrations |
| `server/tests/` | Backend Jest suites |
| `sharedTypes/` | Types shared by the frontend and backend |

### Database schema

![Entity relationship diagram showing users and products linked to cart rows and reviews, plus the standalone session table](docs/database-erd.png)

## Local setup

### 1. Prerequisites and installation

Use Node.js **22.12 or newer**, npm, and a running PostgreSQL installation with the `psql` and `createdb` commands available. The PostgreSQL role you use must be able to create the development database and its tables.

```bash
git clone https://github.com/Developer-Dave1/ecommerce_store.git
cd ecommerce_store
cd server
npm ci
cd ../client
npm ci
cd ..
cp server/.env.example server/.env
```

If you already have the repository locally, start at `cd server` from the repository root.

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

If you already have an application database, see [Existing databases](#existing-databases).

Run these commands from the repository root against a **new, empty database**:

```bash
createdb ecommerce_store
psql -v ON_ERROR_STOP=1 -d ecommerce_store -f server/db/schema.sql
psql -v ON_ERROR_STOP=1 -d ecommerce_store -f server/db/seed.sql
```

The schema includes the session table and its expiration index. The seed loads 20 sample products, including an out-of-stock item, and two labeled demo reviews per product.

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

### Existing databases

If you previously used `ecommerce_test` for application data, stop the backend and other connections to that database, then rename it once:

```bash
psql -v ON_ERROR_STOP=1 -d postgres -c "ALTER DATABASE ecommerce_test RENAME TO ecommerce_store;"
```

This preserves existing tables and data. Set `PGDATABASE=ecommerce_store` in any existing `server/.env`, then restart the backend.

If your existing `users` table lacks `is_admin`, apply [the admin migration](server/db/migrations/002_add_user_is_admin.sql). You can rerun `server/db/seed.sql` to add missing sample products and demo reviews while preserving existing prices, descriptions, and inventory.

## Local customer demo

On this project's local demo database, sign in as `testuser` with password `essentialspwhere` to try the saved cart and review flows as a regular customer. On a fresh install, create the account through **Login → Sign up**. The seed loads products and reviews.

## Admin editing demo

On the existing local demo database, sign in as `admin` with password `essentialsadmin` and skip to step 4. On a fresh local install, follow all four steps.

1. Create an account named `admin` with password `essentialsadmin` through **Login → Sign up**.
2. From a terminal, promote the local account.

   ```bash
   psql -d ecommerce_store -c "UPDATE users SET is_admin = TRUE WHERE username = 'admin';"
   ```

3. Log out and log back in to refresh the session role.
4. Open a product, choose **Edit product**, change a field, and save. The product details update and the shared MessageBar shows **Product updated successfully.**

Express checks the session’s admin role and validates the update before saving it to PostgreSQL. A regular account cannot save edits through the admin endpoint.

## Storefront API

These are the Express routes used by the React storefront. Sign-in state is carried by the session cookie. In local development, Vite exposes the cart routes to the browser under `/api/cart`.

| Access | Method and path | Purpose |
| --- | --- | --- |
| Public | `GET /products` | Load the catalog. Pass `?page=1` for six products and pagination metadata. |
| Public | `GET /products/item/:product_id/reviews` | List product reviews. |
| Public | `POST /signup`, `POST /login` | Create an account or sign in. Both establish a session. |
| Public | `POST /logout` | End the current session. |
| Public | `GET /session` | Return the current username and admin role, or `204 No Content` for a guest. |
| Signed-in | `GET /cart`, `POST /cart/add`, `POST /cart/remove` | Load the saved cart, reserve stock, or remove a row and return its units to stock. |
| Signed-in | `POST /products/item/:product_id/review`, `POST /products/item/:product_id/review/delete` | Post or delete the current user's review. Posting accepts `product_id` and `comment`. |
| Admin | `PUT /admin/:product_id` | Save `product_name`, `price`, `quantity`, and `description`. |

The category and single-product handlers are incomplete. The storefront loads product details from the catalog.

On page load, the storefront calls `GET /session` to restore the signed-in state after a refresh. Guests can browse products and read reviews. Cart and review changes require a session, and product updates require the admin role.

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
