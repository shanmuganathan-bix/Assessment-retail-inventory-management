const express = require('express');
const { verifyToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Every route below requires a valid JWT access token
router.use(verifyToken);

// Admin only
router.get('/admin', authorizeRoles('Admin'), (req, res) => {
  res.json({
    message: 'Welcome to the Admin authorized route.',
    user: req.user,
  });
});

// Admin and Warehouse Manager
router.get('/warehouse', authorizeRoles('Admin', 'Warehouse Manager'), (req, res) => {
  res.json({
    message: 'Welcome to the Warehouse Manager authorized route.',
    user: req.user,
  });
});

// Admin and Sales Manager
router.get('/sales', authorizeRoles('Admin', 'Sales Manager'), (req, res) => {
  res.json({
    message: 'Welcome to the Sales Manager authorized route.',
    user: req.user,
  });
});

// All three authenticated roles
router.get(
  '/dashboard',
  authorizeRoles('Admin', 'Warehouse Manager', 'Sales Manager'),
  (req, res) => {
    res.json({
      message: 'Welcome to the shared protected dashboard.',
      user: req.user,
    });
  }
);

module.exports = router;
