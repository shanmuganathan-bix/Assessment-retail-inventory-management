const express = require('express');
const sql = require('mssql');
const { verifyToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// ============================================================================
// ORDER SCHEMA (Written directly in the CRUD API)
// MS SQL Table: dbo.Orders
// ============================================================================
const ORDER_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

const orderSchema = {
  orderNumber: { type: 'string', required: true, maxLength: 50 },
  customerName: { type: 'string', required: true, maxLength: 150 },
  productId: { type: 'integer', required: true, min: 1 },
  quantity: { type: 'integer', required: true, min: 1 },
  totalAmount: { type: 'number', required: true, min: 0 },
  status: { type: 'string', required: false, default: 'Pending', enum: ORDER_STATUSES },
};

function validateOrder(body, isUpdate = false) {
  const errors = [];
  const data = {};

  if (!body || typeof body !== 'object') {
    return { errors: ['Request body is required'], data };
  }

  for (const [field, rules] of Object.entries(orderSchema)) {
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
      } else if (rules.enum && !rules.enum.includes(value)) {
        errors.push(`${field} must be one of: ${rules.enum.join(', ')}`);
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
    errors.push(
      'Provide at least one field to update (orderNumber, customerName, productId, quantity, totalAmount, status)'
    );
  }

  return { errors, data };
}

// All Order routes require a valid access token
router.use(verifyToken);

// READ ALL: Admin, Sales Manager
router.get('/', authorizeRoles('Admin', 'Sales Manager'), async (req, res, next) => {
  try {
    const db = await req.app.locals.getDb();
    const result = await db.request().query(`
      SELECT id, orderNumber, customerName, productId, quantity, totalAmount, status, createdBy, createdAt, updatedAt
      FROM dbo.Orders
      ORDER BY id DESC
    `);

    res.json({ orders: result.recordset });
  } catch (err) {
    next(err);
  }
});

// READ ONE: Admin, Sales Manager
router.get('/:id', authorizeRoles('Admin', 'Sales Manager'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid order id.' });
    }

    const db = await req.app.locals.getDb();
    const result = await db
      .request()
      .input('id', sql.Int, id)
      .query(`
        SELECT id, orderNumber, customerName, productId, quantity, totalAmount, status, createdBy, createdAt, updatedAt
        FROM dbo.Orders
        WHERE id = @id
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    res.json({ order: result.recordset[0] });
  } catch (err) {
    next(err);
  }
});

// CREATE: Admin, Sales Manager
router.post('/', authorizeRoles('Admin', 'Sales Manager'), async (req, res, next) => {
  try {
    const { errors, data } = validateOrder(req.body, false);
    if (errors.length > 0) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    const db = await req.app.locals.getDb();
    const result = await db
      .request()
      .input('orderNumber', sql.NVarChar(50), data.orderNumber)
      .input('customerName', sql.NVarChar(150), data.customerName)
      .input('productId', sql.Int, data.productId)
      .input('quantity', sql.Int, data.quantity)
      .input('totalAmount', sql.Decimal(12, 2), data.totalAmount)
      .input('status', sql.NVarChar(30), data.status)
      .input('createdBy', sql.Int, req.user.id)
      .query(`
        INSERT INTO dbo.Orders (orderNumber, customerName, productId, quantity, totalAmount, status, createdBy)
        OUTPUT INSERTED.*
        VALUES (@orderNumber, @customerName, @productId, @quantity, @totalAmount, @status, @createdBy)
      `);

    res.status(201).json({
      message: 'Order created successfully.',
      order: result.recordset[0],
    });
  } catch (err) {
    if (err.number === 2627 || err.number === 2601) {
      return res.status(409).json({ error: 'An order with this orderNumber already exists.' });
    }
    if (err.number === 547) {
      return res.status(400).json({ error: 'Referenced productId does not exist.' });
    }
    next(err);
  }
});

// UPDATE: Admin, Sales Manager
router.put('/:id', authorizeRoles('Admin', 'Sales Manager'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid order id.' });
    }

    const { errors, data } = validateOrder(req.body, true);
    if (errors.length > 0) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    const db = await req.app.locals.getDb();
    const existing = await db
      .request()
      .input('id', sql.Int, id)
      .query(
        'SELECT id, orderNumber, customerName, productId, quantity, totalAmount, status FROM dbo.Orders WHERE id = @id'
      );

    if (existing.recordset.length === 0) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    const current = existing.recordset[0];
    const updated = {
      orderNumber: data.orderNumber !== undefined ? data.orderNumber : current.orderNumber,
      customerName: data.customerName !== undefined ? data.customerName : current.customerName,
      productId: data.productId !== undefined ? data.productId : current.productId,
      quantity: data.quantity !== undefined ? data.quantity : current.quantity,
      totalAmount: data.totalAmount !== undefined ? data.totalAmount : current.totalAmount,
      status: data.status !== undefined ? data.status : current.status,
    };

    const result = await db
      .request()
      .input('id', sql.Int, id)
      .input('orderNumber', sql.NVarChar(50), updated.orderNumber)
      .input('customerName', sql.NVarChar(150), updated.customerName)
      .input('productId', sql.Int, updated.productId)
      .input('quantity', sql.Int, updated.quantity)
      .input('totalAmount', sql.Decimal(12, 2), updated.totalAmount)
      .input('status', sql.NVarChar(30), updated.status)
      .query(`
        UPDATE dbo.Orders
        SET orderNumber = @orderNumber,
            customerName = @customerName,
            productId = @productId,
            quantity = @quantity,
            totalAmount = @totalAmount,
            status = @status,
            updatedAt = SYSUTCDATETIME()
        OUTPUT INSERTED.*
        WHERE id = @id
      `);

    res.json({
      message: 'Order updated successfully.',
      order: result.recordset[0],
    });
  } catch (err) {
    if (err.number === 2627 || err.number === 2601) {
      return res.status(409).json({ error: 'An order with this orderNumber already exists.' });
    }
    if (err.number === 547) {
      return res.status(400).json({ error: 'Referenced productId does not exist.' });
    }
    next(err);
  }
});

// DELETE: Admin only
router.delete('/:id', authorizeRoles('Admin'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid order id.' });
    }

    const db = await req.app.locals.getDb();
    const result = await db
      .request()
      .input('id', sql.Int, id)
      .query('DELETE FROM dbo.Orders OUTPUT DELETED.id WHERE id = @id');

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    res.json({ message: 'Order deleted successfully.', deletedId: id });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
