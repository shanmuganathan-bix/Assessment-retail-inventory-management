# Assessment Retail

Assessment Retail is a retail inventory and order management application designed to help users manage products, warehouse stock, stock movements, customer orders, and operational reports.

The application has a React + TypeScript frontend and a Node.js + Express backend connected to Microsoft SQL Server.

> **Implementation status:** The frontend screens and workflows have been developed. The backend authentication flow is being moved to HttpOnly cookies; verify login, protected requests, refresh, and logout together before describing it as fully complete. The Express API currently includes authentication, role, product, and order routes. Some inventory, stock-transfer, stock-history, dashboard, and reporting screens still use frontend mock data and are planned for backend integration.

## Features

- User authentication and role-based access for Admin, Warehouse Manager, and Sales Manager.
- Dashboard with retail and inventory overview.
- Product management: list, search, filter, create, edit, and delete products.
- Warehouse inventory views and stock-transfer workflows.
- Stock movement/history views.
- Order list, order details, status updates, and cancellation workflow.
- Stock and order reports, including charts and CSV export.

The availability of each feature through the backend depends on the integration status described above.

## Technology stack

### Frontend

- React with TypeScript
- Vite
- Material UI (MUI)
- Redux Toolkit and React Redux
- React Router
- Formik and Yup
- Axios
- Charting library used by the reporting screens

### Backend

- Node.js
- Express
- Microsoft SQL Server
- `mssql` for database access
- `bcryptjs` for password hashing and verification
- `jsonwebtoken` for JWT creation and verification
- `cookie-parser` for reading authentication cookies
- `cors` and `dotenv`

## Repository layout

The following is the intended layout. Adjust the `frontend/` and `backend/` directory names below if your repository currently uses different names.

```text
assessment-retail/
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── redux/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── types/
│   │   └── utils/
│   ├── .env.example
│   └── package.json
├── backend/
│   ├── middleware/
│   ├── routes/
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── database/
│   └── schema.sql
├── docs/
│   ├── ARCHITECTURE.md
│   └── AI_USAGE.md
├── .gitignore
└── README.md
```

## Prerequisites

Install the following before setting up the project:

- Node.js (use an active LTS release) and npm.
- Microsoft SQL Server (local, Docker, or a reachable SQL Server instance).
- SQL Server Management Studio (SSMS) or another SQL client to create the database and run the schema script.
- Git.

The backend uses the Microsoft SQL Server Node driver. On Windows, ensure the required Microsoft ODBC driver for SQL Server is installed if your local SQL Server setup requires it.

## Setup and execution

### 1. Clone the repository

```bash
git clone <YOUR_GIT_REPOSITORY_URL>
cd assessment-retail
```

### 2. Create the database

1. Open SQL Server Management Studio.
2. Connect to your SQL Server instance.
3. Create the database named `AssessmentRetailDB` (or use the database name configured in the backend environment file).
4. Execute the project's SQL schema script to create the tables and constraints.
5. Add the initial user accounts using the project's user-seeding process or an approved registration process. Store password hashes generated with bcrypt; do not store plain-text passwords.

The current authentication schema uses `dbo.Users` and `dbo.RefreshTokens`. Product and order APIs use `dbo.Products` and `dbo.Orders`.

> Place the actual SQL creation/seed script in the repository (for example, `database/schema.sql`) and update this section with its exact filename before publishing.

### 3. Configure the backend

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory. Use the following as a template and replace the placeholder values:

```env
PORT=5000

DB_SERVER=localhost
# Set DB_PORT when connecting to a server/port rather than a named instance.
# DB_PORT=1433
DB_NAME=AssessmentRetailDB
DB_USER=YOUR_SQL_USERNAME
DB_PASSWORD=YOUR_SQL_PASSWORD
DB_ENCRYPT=true
DB_TRUST_SERVER_CERTIFICATE=true

# Generate long, random, independent secrets. Never commit real secrets.
JWT_ACCESS_SECRET=REPLACE_WITH_A_LONG_RANDOM_SECRET
JWT_REFRESH_SECRET=REPLACE_WITH_A_DIFFERENT_LONG_RANDOM_SECRET
JWT_ACCESS_EXPIRES_IN=150m
JWT_REFRESH_EXPIRES_IN=7d
```

The database server name, port, encryption settings, and credentials must match your SQL Server configuration. Do not commit `.env` files.

Start the backend using the script defined in `backend/package.json`. If the project defines a `dev` script, run:

```bash
npm run dev
```

The API is expected to run at `http://localhost:5000` when using the default port. Check the health endpoint:

```text
GET http://localhost:5000/api/health
```

### 4. Configure the frontend

Open a second terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the Vite development server:

```bash
npm run dev
```

Open the local URL printed by Vite. The current backend CORS configuration allows the frontend origin `http://localhost:5174`; if Vite starts on a different port, update the backend CORS allow-list to match it.

Restart the Vite development server whenever its environment variables change.

### 5. Sign in

Use an account that has already been created in the database. The login endpoint verifies the submitted password against the bcrypt hash stored for that user. The backend sets the access and refresh tokens as HttpOnly cookies; the frontend sends cookies using Axios `withCredentials`.

Do not publish real credentials or production account passwords in this README. If demo accounts are required for an evaluator, create them through a controlled seed script and provide credentials separately through the approved submission channel.

## API overview

The backend currently mounts these route groups under `/api`:

| Route group | Purpose |
|---|---|
| `/api/auth` | Login, refresh, logout, current-user authentication, and registration (where enabled) |
| `/api/roles` | Role/authorization test endpoints |
| `/api/products` | Product CRUD operations |
| `/api/orders` | Order CRUD operations |
| `/api/health` | API health check |

Protected endpoints authenticate using the access-token cookie. Role authorization is enforced by backend middleware for restricted operations.

## Authentication design

- The user signs in with email and password.
- The backend verifies the password using bcrypt.
- The backend issues access and refresh JWTs and stores a hash of the refresh token in SQL Server.
- Tokens are sent to the browser as HttpOnly cookies.
- The frontend uses Axios with `withCredentials: true`.
- When a protected request receives an authentication failure, the frontend attempts to refresh the session and retries the original request.
- Logout revokes the stored refresh token and clears the authentication cookies.

Cookie-based authentication must be protected against CSRF for state-changing requests. Before production deployment, configure and verify the application's CSRF protection, HTTPS, cookie `Secure`/`SameSite` settings, strict CORS origins, and secret management.

## User roles

The application defines these roles:

- **Admin** – administrative access to application functions.
- **Warehouse Manager** – warehouse and inventory-oriented access.
- **Sales Manager** – sales and order-oriented access.

The backend must remain the source of truth for authorization. Hiding a frontend menu item is not a substitute for server-side role checks.

## Development notes

- Keep frontend API calls inside the shared Axios service rather than creating separate unconfigured Axios clients.
- Keep SQL credentials and JWT secrets in backend environment variables only. Vite variables prefixed with `VITE_` are exposed to browser code.
- Do not commit `.env`, database backups, logs, build output, `node_modules`, or real user data.
- Validate request data and enforce business rules on the backend, even when equivalent validation exists in the UI.
- Update this README and `docs/ARCHITECTURE.md` whenever API contracts, database structure, or authentication behaviour changes.

## Build and verification

Run the scripts that are actually defined in each `package.json`. Common Vite scripts include:

```bash
npm run build
npm run preview
```

If linting or automated tests are configured, run those before submitting changes. Do not document a test or build command as available unless the corresponding script exists in the repository.

## Git workflow

Before the first push, review the files that will be committed:

```bash
git status
git diff --check
```

Make sure `.env` files, secrets, credentials, database exports, and generated files are excluded. Then initialize and push the repository (if it is not already a Git repository):

```bash
git init
git add .
git commit -m "Initial commit: Assessment Retail application"
git branch -M main
git remote add origin <YOUR_GIT_REPOSITORY_URL>
git push -u origin main
```

If the repository is already initialized or has a remote, do not repeat `git init` or `git remote add`; inspect `git remote -v` and push to the intended remote.

## Further documentation

- [Application architecture and technical decisions](docs/ARCHITECTURE.md)
- [AI tools usage note](docs/AI_USAGE.md)
