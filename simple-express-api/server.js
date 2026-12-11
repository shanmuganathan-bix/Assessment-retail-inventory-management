
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const sql = require('mssql');
const cookieParser = require('cookie-parser');

const authRoutes = require('./routes/auth');
const roleRoutes = require('./routes/roles');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');

const app = express();
const PORT = process.env.PORT || 5000;

// Basic middleware
app.use(
  cors({
    origin: 'http://localhost:5174',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-CSRF-Token'],
  })
);

app.use(express.json());
app.use(cookieParser());

// MS SQL Server connection config
const serverName = process.env.DB_SERVER || 'localhost';

const dbConfig = {
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || '',
  server: serverName,
  database: process.env.DB_NAME || 'SimpleRetailDB',
  options: {
    encrypt: process.env.DB_ENCRYPT === 'true',
    trustServerCertificate:
      process.env.DB_TRUST_SERVER_CERTIFICATE !== 'false',
  },
};

// Only pass port when not using a named instance
if (!serverName.includes('\\') && process.env.DB_PORT) {
  dbConfig.port = Number(process.env.DB_PORT);
}

let poolPromise = null;

// Shared database connection
app.locals.getDb = async () => {
  if (!poolPromise) {
    poolPromise = new sql.ConnectionPool(dbConfig)
      .connect()
      .then((pool) => {
        console.log(`Connected to MS SQL database: ${dbConfig.database}`);
        return pool;
      })
      .catch((err) => {
        poolPromise = null;
        throw err;
      });
  }

  return poolPromise;
};

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Simple Express API is running',
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err.message);

  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
});

// Start server
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;

