# Simple Express.js API (JWT + Refresh Token + Role Authorization + MS SQL)

A clean, beginner-friendly Node.js + Express.js REST API with:
- **JWT Access Token & Refresh Token Rotation** (`/api/auth/register`, `/login`, `/refresh`, `/logout`, `/me`)
- **Role-Based Protected Routes** for `Admin`, `Warehouse Manager`, and `Sales Manager`
- **Inline Schemas in CRUD APIs** (`routes/products.js` and `routes/orders.js`)
- **Notepad DB Guide** (`db-details.txt`) containing all MS SQL table scripts (no extra DB/migration files in the project)

## Project Structure

```text
simple-express-api/
├── db-details.txt          # Open in Notepad for MS SQL Server tables & setup
├── .env.example            # Environment variables template
├── package.json
├── server.js               # Express app + MS SQL connection helper
├── middleware/
│   └── auth.js             # verifyToken & authorizeRoles middleware
├── routes/
│   ├── auth.js             # Register, Login, Refresh Token, Logout, Me
│   ├── roles.js            # Role-specific protected routes
│   ├── products.js         # Products CRUD (schema written inside file)
│   └── orders.js           # Orders CRUD (schema written inside file)
└── test/
    └── api.test.js         # Automated route, JWT, refresh & RBAC tests
```

## Setup

1. Open `db-details.txt` in Notepad and run the SQL script in SQL Server Management Studio (SSMS) to create `SimpleRetailDB` and its 4 tables.
2. Copy `.env.example` to `.env` and fill in your MS SQL credentials and JWT secrets.
3. Install dependencies and start the server:

```powershell
cd simple-express-api
npm install
npm start
```

## Role Access Matrix

| Endpoint | Admin | Warehouse Manager | Sales Manager |
| --- | :---: | :---: | :---: |
| `GET /api/auth/me` | Yes | Yes | Yes |
| `GET /api/roles/admin` | Yes | No | No |
| `GET /api/roles/warehouse` | Yes | Yes | No |
| `GET /api/roles/sales` | Yes | No | Yes |
| `GET /api/roles/dashboard` | Yes | Yes | Yes |
| `GET /api/products` | Yes | Yes | Yes |
| `POST / PUT /api/products` | Yes | Yes | No |
| `DELETE /api/products/:id` | Yes | No | No |
| `GET / POST / PUT /api/orders` | Yes | No | Yes |
| `DELETE /api/orders/:id` | Yes | No | No |
