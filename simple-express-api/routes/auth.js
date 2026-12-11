const crypto = require('crypto');
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sql = require('mssql');
const { verifyToken } = require('../middleware/auth');
const {
  accessCookieOptions,
  refreshCookieOptions,
} = require("../utils/cookieOptions");

const router = express.Router();

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'dev-access-secret';
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret';
const ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || '150m';
const REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

// ============================================================================
// SCHEMA DEFINITION (written directly in the API file)
// Table: dbo.Users (id, name, email, passwordHash, role, isActive, createdAt)
// Table: dbo.RefreshTokens (id, userId, tokenHash, expiresAt, revokedAt, createdAt)
// ============================================================================
const ALLOWED_ROLES = ['Admin', 'Warehouse Manager', 'Sales Manager'];

const authSchema = {
  register: {
    name: { type: 'string', required: true, minLength: 2 },
    email: { type: 'string', required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
    password: { type: 'string', required: true, minLength: 6 },
    role: { type: 'string', required: true, enum: ALLOWED_ROLES },
  },
  login: {
    email: { type: 'string', required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
    password: { type: 'string', required: true, minLength: 1 },
  },
};

function validateBody(body, schema) {
  const errors = [];
  for (const [field, rules] of Object.entries(schema)) {
    const value = body ? body[field] : undefined;
    if (rules.required && (value === undefined || value === null || value === '')) {
      errors.push(`${field} is required`);
      continue;
    }
    if (value !== undefined) {
      if (rules.type === 'string' && typeof value !== 'string') {
        errors.push(`${field} must be a string`);
      } else if (typeof value === 'string') {
        if (rules.minLength && value.trim().length < rules.minLength) {
          errors.push(`${field} must be at least ${rules.minLength} characters`);
        }
        if (rules.pattern && !rules.pattern.test(value.trim())) {
          errors.push(`${field} format is invalid`);
        }
        if (rules.enum && !rules.enum.includes(value)) {
          errors.push(`${field} must be one of: ${rules.enum.join(', ')}`);
        }
      }
    }
  }
  return errors;
}

// Helper: hash refresh token before storing in MS SQL
function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

// Helper: create access + refresh token pair
function generateTokens(user) {
  const payload = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  const accessToken = jwt.sign(payload, ACCESS_SECRET, { expiresIn: ACCESS_EXPIRES_IN });
  const refreshToken = jwt.sign(
    { id: user.id, role: user.role, jti: crypto.randomUUID() },
    REFRESH_SECRET,
    { expiresIn: REFRESH_EXPIRES_IN }
  );

  const decodedRefresh = jwt.decode(refreshToken);
  const refreshExpiresAt = new Date(decodedRefresh.exp * 1000);

  return { accessToken, refreshToken, refreshExpiresAt };
}

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const errors = validateBody(req.body, authSchema.register);
    if (errors.length > 0) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    const { name, email, password, role } = req.body;
    const normalizedEmail = email.trim().toLowerCase();
    const db = await req.app.locals.getDb();

    // Check if email already exists
    const existing = await db
      .request()
      .input('email', sql.NVarChar(255), normalizedEmail)
      .query('SELECT id FROM dbo.Users WHERE LOWER(email) = @email');

    if (existing.recordset.length > 0) {
      return res.status(409).json({ error: 'Email is already registered.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const inserted = await db
      .request()
      .input('name', sql.NVarChar(100), name.trim())
      .input('email', sql.NVarChar(255), normalizedEmail)
      .input('passwordHash', sql.NVarChar(255), passwordHash)
      .input('role', sql.NVarChar(50), role)
      .query(`
        INSERT INTO dbo.Users (name, email, passwordHash, role)
        OUTPUT INSERTED.id, INSERTED.name, INSERTED.email, INSERTED.role, INSERTED.createdAt
        VALUES (@name, @email, @passwordHash, @role)
      `);

    return res.status(201).json({
      message: 'User registered successfully.',
      user: inserted.recordset[0],
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const errors = validateBody(req.body, authSchema.login);
    if (errors.length > 0) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    const { email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();
    const db = await req.app.locals.getDb();

    const result = await db
      .request()
      .input('email', sql.NVarChar(255), normalizedEmail)
      .query(`
        SELECT id, name, email, passwordHash, role, isActive
        FROM dbo.Users
        WHERE LOWER(email) = @email
      `);

    const user = result.recordset[0];
    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const { accessToken, refreshToken, refreshExpiresAt } = generateTokens(user);

    await db
      .request()
      .input('userId', sql.Int, user.id)
      .input('tokenHash', sql.NVarChar(128), hashToken(refreshToken))
      .input('expiresAt', sql.DateTime2, refreshExpiresAt)
      .query(`
        INSERT INTO dbo.RefreshTokens (userId, tokenHash, expiresAt)
        VALUES (@userId, @tokenHash, @expiresAt)
      `);

    res.cookie("accessToken", accessToken, accessCookieOptions);
    res.cookie("refreshToken", refreshToken, refreshCookieOptions);

    return res.json({
      message: 'Login successful.',
      // accessToken,
      // refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/refresh

// POST /api/auth/refresh
router.post('/refresh', async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        error: 'Refresh token is missing.',
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(refreshToken, REFRESH_SECRET);
    } catch (err) {
      return res.status(401).json({
        error: 'Invalid or expired refresh token.',
      });
    }

    const db = await req.app.locals.getDb();
    const tokenHash = hashToken(refreshToken);

    // Verify the refresh token exists and is still valid.
    const tokenResult = await db
      .request()
      .input('tokenHash', sql.NVarChar(128), tokenHash)
      .query(`
        SELECT id, userId, expiresAt, revokedAt
        FROM dbo.RefreshTokens
        WHERE tokenHash = @tokenHash
      `);

    const storedToken = tokenResult.recordset[0];

    if (
      !storedToken ||
      storedToken.revokedAt ||
      new Date(storedToken.expiresAt) <= new Date()
    ) {
      return res.status(401).json({
        error: 'Refresh token is revoked or expired.',
      });
    }

    // Ensure the token belongs to the decoded user.
    if (storedToken.userId !== decoded.id) {
      return res.status(401).json({
        error: 'Invalid refresh token.',
      });
    }

    // Fetch current user information.
    const userResult = await db
      .request()
      .input('id', sql.Int, decoded.id)
      .query(`
        SELECT id, name, email, role, isActive
        FROM dbo.Users
        WHERE id = @id
      `);

    const user = userResult.recordset[0];

    if (!user || !user.isActive) {
      return res.status(401).json({
        error: 'User account not found or inactive.',
      });
    }

    // Revoke the old refresh token.
    await db
      .request()
      .input('id', sql.Int, storedToken.id)
      .query(`
        UPDATE dbo.RefreshTokens
        SET revokedAt = SYSUTCDATETIME()
        WHERE id = @id AND revokedAt IS NULL
      `);

    // Generate a new access and refresh token pair.
    const newTokens = generateTokens(user);

    // Save the new refresh token hash.
    await db
      .request()
      .input('userId', sql.Int, user.id)
      .input('tokenHash', sql.NVarChar(128), hashToken(newTokens.refreshToken))
      .input('expiresAt', sql.DateTime2, newTokens.refreshExpiresAt)
      .query(`
        INSERT INTO dbo.RefreshTokens (userId, tokenHash, expiresAt)
        VALUES (@userId, @tokenHash, @expiresAt)
      `);

    // Send new tokens through HttpOnly cookies.
    res.cookie('accessToken', newTokens.accessToken, accessCookieOptions);
    res.cookie('refreshToken', newTokens.refreshToken, refreshCookieOptions);

    return res.json({
      message: 'Token refreshed successfully.',
    });

  } catch (err) {
    next(err);
  }
});


// POST /api/auth/logout

// POST /api/auth/logout
router.post('/logout', async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    // Revoke the refresh token in the database, if available.
    if (refreshToken) {
      const db = await req.app.locals.getDb();

      await db
        .request()
        .input('tokenHash', sql.NVarChar(128), hashToken(refreshToken))
        .query(`
          UPDATE dbo.RefreshTokens
          SET revokedAt = SYSUTCDATETIME()
          WHERE tokenHash = @tokenHash
            AND revokedAt IS NULL
        `);
    }

    // Clear cookies using the same cookie settings used when setting them.
    const {
      maxAge: accessMaxAge,
      expires: accessExpires,
      ...accessClearOptions
    } = accessCookieOptions;

    const {
      maxAge: refreshMaxAge,
      expires: refreshExpires,
      ...refreshClearOptions
    } = refreshCookieOptions;

    res.clearCookie('accessToken', accessClearOptions);
    res.clearCookie('refreshToken', refreshClearOptions);

    return res.json({
      message: 'Logged out successfully.',
    });

  } catch (err) {
    next(err);
  }
});


// GET /api/auth/me (Protected route)
router.get('/me', verifyToken, (req, res) => {
  res.json({
    message: 'Authenticated user profile.',
    user: req.user,
  });
});

module.exports = router;
