const express = require('express');
const sql = require('mssql');
const { verifyToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// ============================================================================
// PRODUCT SCHEMA (Written directly in the CRUD API)
// MS SQL Table: dbo.Products
// ============================================================================
const productSchema = {
  sku: { type: 'string', required: true, maxLength: 50 },
  name: { type: 'string', required: true, maxLength: 150 },
  category: { type: 'string', required: true, maxLength: 100 },
  price: { type: 'number', required: true, min: 0 },
  stock: { type: 'integer', required: false, default: 0, min: 0 },
};

function validateProduct(body, isUpdate = false) {
  const errors = [];
  const data = {};

  if (!body || typeof body !== 'object') {
    return { errors: ['Request body is required'], data };
  }

  for (const [field, rules] of Object.entries(productSchema)) {
    const value = body[field];

    if (value === undefined || value === null || value === '') {
      if (!isUpdate && rules.required) {
        errors.push(`${field} is required`);
      } else if (!isUpdate && rules.default !== undefined) {
        data[field] = rules.default;
      }
      continue;
    }

    if (rules.type === 'string') {
      if (typeof value !== 'string' || !value.trim()) {
        errors.push(`${field} must be a non-empty string`);
      } else if (rules.maxLength && value.trim().length > rules.maxLength) {
        errors.push(`${field} must be at most ${rules.maxLength} characters`);
      } else {
        data[field] = value.trim();
      }
    } else if (rules.type === 'number') {
      const num = typeof value === 'boolean' ? NaN : Number(value);
      if (Number.isNaN(num) || num < rules.min) {
        errors.push(`${field} must be a number >= ${rules.min}`);
      } else {
        data[field] = num;
      }
    } else if (rules.type === 'integer') {
      const num = typeof value === 'boolean' ? NaN : Number(value);
      if (!Number.isInteger(num) || num < rules.min) {
        errors.push(`${field} must be an integer >= ${rules.min}`);
      } else {
        data[field] = num;
      }
    }
  }

  if (isUpdate && Object.keys(data).length === 0 && errors.length === 0) {
    errors.push('Provide at least one field to update (sku, name, category, price, stock)');
  }

  return { errors, data };
}

// All Product routes require a valid access token
router.use(verifyToken);

// READ ALL: Admin, Warehouse Manager, Sales Manager
router.get(
  '/',
  authorizeRoles('Admin', 'Warehouse Manager', 'Sales Manager'),
  async (req, res, next) => {
    try {
      const db = await req.app.locals.getDb();
      const result = await db.request().query(`
        SELECT id, sku, name, category, price, stock, createdAt, updatedAt
        FROM dbo.Products
        ORDER BY id DESC
      `);

      res.json({ products: result.recordset });
    } catch (err) {
      next(err);
    }
  }
);

// READ ONE: Admin, Warehouse Manager, Sales Manager
router.get(
  '/:id',
  authorizeRoles('Admin', 'Warehouse Manager', 'Sales Manager'),
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid product id.' });
      }

      const db = await req.app.locals.getDb();
      const result = await db
        .request()
        .input('id', sql.Int, id)
        .query(`
          SELECT id, sku, name, category, price, stock, createdAt, updatedAt
          FROM dbo.Products
          WHERE id = @id
        `);

      if (result.recordset.length === 0) {
        return res.status(404).json({ error: 'Product not found.' });
      }

      res.json({ product: result.recordset[0] });
    } catch (err) {
      next(err);
    }
  }
);

// CREATE: Admin, Warehouse Manager
router.post(
  '/',
  authorizeRoles('Admin', 'Warehouse Manager'),
  async (req, res, next) => {
    try {
      const { errors, data } = validateProduct(req.body, false);
      if (errors.length > 0) {
        return res.status(400).json({ error: 'Validation failed', details: errors });
      }

      const db = await req.app.locals.getDb();
      const result = await db
        .request()
        .input('sku', sql.NVarChar(50), data.sku)
        .input('name', sql.NVarChar(150), data.name)
        .input('category', sql.NVarChar(100), data.category)
        .input('price', sql.Decimal(12, 2), data.price)
        .input('stock', sql.Int, data.stock)
        .query(`
          INSERT INTO dbo.Products (sku, name, category, price, stock)
          OUTPUT INSERTED.*
          VALUES (@sku, @name, @category, @price, @stock)
        `);

      res.status(201).json({
        message: 'Product created successfully.',
        product: result.recordset[0],
      });
    } catch (err) {
      if (err.number === 2627 || err.number === 2601) {
        return res.status(409).json({ error: 'A product with this SKU already exists.' });
      }
      next(err);
    }
  }
);

// UPDATE: Admin, Warehouse Manager
router.put(
  '/:id',
  authorizeRoles('Admin', 'Warehouse Manager'),
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid product id.' });
      }

      const { errors, data } = validateProduct(req.body, true);
      if (errors.length > 0) {
        return res.status(400).json({ error: 'Validation failed', details: errors });
      }

      const db = await req.app.locals.getDb();
      const existing = await db
        .request()
        .input('id', sql.Int, id)
        .query('SELECT id, sku, name, category, price, stock FROM dbo.Products WHERE id = @id');

      if (existing.recordset.length === 0) {
        return res.status(404).json({ error: 'Product not found.' });
      }

      const current = existing.recordset[0];
      const updated = {
        sku: data.sku !== undefined ? data.sku : current.sku,
        name: data.name !== undefined ? data.name : current.name,
        category: data.category !== undefined ? data.category : current.category,
        price: data.price !== undefined ? data.price : current.price,
        stock: data.stock !== undefined ? data.stock : current.stock,
      };

      const result = await db
        .request()
        .input('id', sql.Int, id)
        .input('sku', sql.NVarChar(50), updated.sku)
        .input('name', sql.NVarChar(150), updated.name)
        .input('category', sql.NVarChar(100), updated.category)
        .input('price', sql.Decimal(12, 2), updated.price)
        .input('stock', sql.Int, updated.stock)
        .query(`
          UPDATE dbo.Products
          SET sku = @sku,
              name = @name,
              category = @category,
              price = @price,
              stock = @stock,
              updatedAt = SYSUTCDATETIME()
          OUTPUT INSERTED.*
          WHERE id = @id
        `);

      res.json({
        message: 'Product updated successfully.',
        product: result.recordset[0],
      });
    } catch (err) {
      if (err.number === 2627 || err.number === 2601) {
        return res.status(409).json({ error: 'A product with this SKU already exists.' });
      }
      next(err);
    }
  }
);

// DELETE: Admin only
router.delete('/:id', authorizeRoles('Admin'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid product id.' });
    }

    const db = await req.app.locals.getDb();
    const result = await db
      .request()
      .input('id', sql.Int, id)
      .query('DELETE FROM dbo.Products OUTPUT DELETED.id WHERE id = @id');

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    res.json({ message: 'Product deleted successfully.', deletedId: id });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
