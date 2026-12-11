# Application Architecture and Technical Decisions

## 1. Architecture overview

Assessment Retail follows a client-server architecture. The React application is responsible for presentation, navigation, form interaction, and client-side state. The Express API is responsible for authentication, authorization, request handling, business rules, and database access. Microsoft SQL Server stores application and authentication data.

```mermaid
flowchart TD
    U[User] --> FE[React + TypeScript frontend]
    FE --> UI[Pages and reusable MUI components]
    FE --> STATE[Redux Toolkit state]
    FE --> API[Shared Axios API service]
    API -->|HTTP requests with cookies| BE[Node.js + Express API]
    BE --> MW[Authentication and role middleware]
    MW --> ROUTES[API route handlers]
    ROUTES --> DB[(Microsoft SQL Server)]
```

## 2. Frontend structure

The frontend is built with React and TypeScript and bundled by Vite.

- **Pages:** Feature screens are organized by domain, including authentication, dashboard, products, inventory, orders, and reports.
- **Components:** Shared UI and layout components are reused across pages.
- **Routing:** React Router manages navigation. Protected routes control access to authenticated sections of the application.
- **UI library:** Material UI provides the component system and layout primitives.
- **Forms:** Formik manages form state and submission; Yup provides schema-based validation.
- **State management:** Redux Toolkit stores shared application state, including the authenticated user and feature state.
- **API access:** A shared Axios instance centralizes the API base URL, cookie credentials, and response handling.
- **Types:** TypeScript interfaces and types define frontend data contracts.

### Why these choices were made

- TypeScript helps catch contract and data-shape errors during development.
- React component composition supports reusable page layouts and controls.
- Redux Toolkit provides a predictable place for shared state.
- Formik and Yup separate form state handling from validation rules.
- A shared Axios client keeps API configuration consistent across features.

## 3. Backend structure

The backend uses Node.js and Express. `server.js` configures middleware, the SQL Server connection pool, health checking, route mounting, and error handling.

- **Routes:** Route modules group endpoints by domain (`auth`, `roles`, `products`, and `orders`).
- **Middleware:** Authentication middleware verifies access tokens; role middleware restricts endpoints to permitted roles.
- **Database access:** The `mssql` package connects to SQL Server. A shared connection pool is exposed to route handlers through the Express application.
- **Configuration:** `dotenv` loads local environment variables. Database credentials and JWT secrets belong only in the backend environment.
- **Password security:** `bcryptjs` verifies password hashes rather than comparing or storing plain-text passwords.

### Why these choices were made

- Express provides a straightforward route and middleware model.
- Separating routes by domain keeps endpoint responsibilities organized.
- A shared SQL connection pool avoids creating a new database connection for every request.
- Server-side authentication and role checks prevent authorization from depending only on frontend UI behaviour.

## 4. Authentication and authorization

The application uses access and refresh JWTs delivered through HttpOnly cookies.

```mermaid
sequenceDiagram
    participant Browser
    participant API as Express API
    participant DB as SQL Server
    Browser->>API: POST /api/auth/login (email, password)
    API->>DB: Find active user
    DB-->>API: User and password hash
    API->>API: Verify password and generate tokens
    API->>DB: Store hash of refresh token
    API-->>Browser: Set HttpOnly accessToken and refreshToken cookies
    Browser->>API: Protected request with cookies
    API->>API: Verify access token and role
    API-->>Browser: Protected response
```

Refresh-token rotation validates the refresh JWT and its corresponding stored token hash, revokes the previous refresh-token record, and stores a hash for the newly issued refresh token. Logout revokes the current refresh token and clears the cookies.

The intended frontend configuration uses Axios with `withCredentials: true`. It must not read HttpOnly tokens or attach them manually in an Authorization header. Verify that the backend middleware, refresh route, logout route, cookie options, and CORS settings all use the same cookie-based design before considering the flow complete.

**Security considerations:** HttpOnly cookies reduce exposure of tokens to JavaScript, but cookie authentication still requires CSRF protection for state-changing requests. Production deployment also requires HTTPS, secure cookie settings, a strict CORS allow-list, strong independent JWT secrets, safe registration rules, and appropriate rate limiting and input validation.

## 5. Database design

The SQL Server schema currently includes the following core tables:

| Table | Responsibility |
|---|---|
| `dbo.Users` | User identity, email, password hash, role, and active status |
| `dbo.RefreshTokens` | Hashed refresh-token records, expiry, and revocation information |
| `dbo.Products` | Product SKU, name, category, price, and stock fields |
| `dbo.Orders` | Order number, customer, product, quantity, amount, status, and creator |

Foreign keys connect refresh-token records to users, and orders to products and their creating users. Unique constraints protect identifiers such as user email, product SKU, and order number. Check constraints restrict supported roles and order statuses.

The current database design does not yet include the warehouse, per-warehouse inventory, stock transfer, or stock movement/history tables required to persist all inventory workflows. Those tables and their transactional rules should be designed before replacing the corresponding frontend mock data.

## 6. Current implementation boundary

| Area | Current state |
|---|---|
| Login and cookie-based authentication | Backend cookie implementation is in progress; verify login, cookie-based middleware, refresh rotation, and logout end to end |
| Role middleware and role routes | Backend routes/middleware implemented |
| Product APIs | Backend CRUD routes implemented; frontend integration and field alignment need verification |
| Order APIs | Backend CRUD routes implemented; frontend integration and status-transition enforcement need verification |
| Dashboard | Frontend screen implemented; data integration pending |
| Warehouse inventory | Frontend workflow implemented with mock data; backend persistence pending |
| Stock transfers and stock history | Frontend workflow implemented with mock data; backend persistence pending |
| Reports | Frontend reports and CSV export implemented; backend data integration pending |

The implementation boundary should be updated as each feature is connected to and verified against the backend.

## 7. Key technical decisions and follow-up work

1. **Backend authorization is authoritative.** Frontend role-based navigation improves usability, but each restricted API must independently enforce permissions.
2. **Use HttpOnly cookies for JWTs.** This avoids exposing token values to application JavaScript. CSRF defences are still required.
3. **Hash refresh tokens in the database.** The database stores a hash, not the raw refresh-token value, allowing server-side revocation and rotation.
4. **Use a shared database connection pool.** Route handlers reuse the application's SQL connection pool.
5. **Keep secrets out of source control.** Local `.env` files are not committed; deployment secrets should be injected through the hosting environment or a secrets manager.
6. **Align product and inventory data models.** The current product schema has a stock field, while warehouse inventory requires per-warehouse quantities. A clear source of truth is needed to avoid inconsistent stock totals.
7. **Enforce order state transitions on the server.** The API should validate allowed transitions and cancellation rules rather than accepting arbitrary status changes.
8. **Protect referential integrity.** Product deletion should return a clear conflict when related orders or inventory records exist.
9. **Validate cookie and CSRF configuration.** Cookie domain, path, `SameSite`, `Secure`, CORS, and CSRF token handling must be consistent between frontend and backend environments.

## 8. Running the application

See the root [README](../README.md) for prerequisites, environment configuration, database setup, and local execution instructions.
