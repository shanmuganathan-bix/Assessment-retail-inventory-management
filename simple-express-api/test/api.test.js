const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const app = require('../server');

// Lightweight in-memory MS SQL mock so we can test all Express routes,
// JWT access/refresh tokens, RBAC middleware, and inline CRUD schemas
// without needing a live SQL Server running during tests.
function createMockDb() {
  const users = [];
  const refreshTokens = [];
  const products = [];
  const orders = [];
  let nextUserId = 1;
  let nextTokenId = 1;
  let nextProductId = 1;
  let nextOrderId = 1;

  return {
    request() {
      const params = {};
      return {
        input(name, _type, value) {
          params[name] = value;
          return this;
        },
        async query(sqlText) {
          const q = sqlText.trim();

          // Users
          if (q.includes('SELECT id FROM dbo.Users')) {
            const found = users.filter((u) => u.email.toLowerCase() === params.email.toLowerCase());
            return { recordset: found.map((u) => ({ id: u.id })) };
          }
          if (q.includes('INSERT INTO dbo.Users')) {
            const user = {
              id: nextUserId++,
              name: params.name,
              email: params.email,
              passwordHash: params.passwordHash,
              role: params.role,
              isActive: true,
              createdAt: new Date().toISOString(),
            };
            users.push(user);
            return {
              recordset: [
                {
                  id: user.id,
                  name: user.name,
                  email: user.email,
                  role: user.role,
                  createdAt: user.createdAt,
                },
              ],
            };
          }
          if (q.includes('FROM dbo.Users') && q.includes('WHERE LOWER(email) = @email')) {
            const found = users.filter((u) => u.email.toLowerCase() === params.email.toLowerCase());
            return { recordset: found };
          }
          if (q.includes('FROM dbo.Users WHERE id = @id')) {
            const found = users.filter((u) => u.id === params.id);
            return { recordset: found };
          }

          // RefreshTokens
          if (q.includes('INSERT INTO dbo.RefreshTokens')) {
            refreshTokens.push({
              id: nextTokenId++,
              userId: params.userId,
              tokenHash: params.tokenHash,
              expiresAt: params.expiresAt,
              revokedAt: null,
              createdAt: new Date(),
            });
            return { recordset: [] };
          }
          if (q.includes('FROM dbo.RefreshTokens') && q.includes('WHERE tokenHash = @tokenHash')) {
            const found = refreshTokens.filter((t) => t.tokenHash === params.tokenHash);
            return { recordset: found };
          }
          if (q.includes('UPDATE dbo.RefreshTokens') && q.includes('WHERE id = @id')) {
            const row = refreshTokens.find((t) => t.id === params.id);
            if (row) row.revokedAt = new Date();
            return { recordset: [] };
          }
          if (q.includes('UPDATE dbo.RefreshTokens') && q.includes('WHERE tokenHash = @tokenHash')) {
            const row = refreshTokens.find((t) => t.tokenHash === params.tokenHash && !t.revokedAt);
            if (row) row.revokedAt = new Date();
            return { recordset: [] };
          }

          // Products
          if (q.includes('FROM dbo.Products') && q.includes('ORDER BY id DESC')) {
            return { recordset: [...products].reverse() };
          }
          if (q.includes('FROM dbo.Products') && q.includes('WHERE id = @id')) {
            return { recordset: products.filter((p) => p.id === params.id) };
          }
          if (q.includes('INSERT INTO dbo.Products')) {
            if (products.some((p) => p.sku === params.sku)) {
              const err = new Error('Unique violation');
              err.number = 2627;
              throw err;
            }
            const product = {
              id: nextProductId++,
              sku: params.sku,
              name: params.name,
              category: params.category,
              price: params.price,
              stock: params.stock,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            };
            products.push(product);
            return { recordset: [product] };
          }
          if (q.includes('UPDATE dbo.Products')) {
            const idx = products.findIndex((p) => p.id === params.id);
            if (idx === -1) return { recordset: [] };
            products[idx] = {
              ...products[idx],
              sku: params.sku,
              name: params.name,
              category: params.category,
              price: params.price,
              stock: params.stock,
              updatedAt: new Date().toISOString(),
            };
            return { recordset: [products[idx]] };
          }
          if (q.includes('DELETE FROM dbo.Products')) {
            const idx = products.findIndex((p) => p.id === params.id);
            if (idx === -1) return { recordset: [] };
            const [deleted] = products.splice(idx, 1);
            return { recordset: [{ id: deleted.id }] };
          }

          // Orders
          if (q.includes('FROM dbo.Orders') && q.includes('ORDER BY id DESC')) {
            return { recordset: [...orders].reverse() };
          }
          if (q.includes('FROM dbo.Orders') && q.includes('WHERE id = @id')) {
            return { recordset: orders.filter((o) => o.id === params.id) };
          }
          if (q.includes('INSERT INTO dbo.Orders')) {
            const order = {
              id: nextOrderId++,
              orderNumber: params.orderNumber,
              customerName: params.customerName,
              productId: params.productId,
              quantity: params.quantity,
              totalAmount: params.totalAmount,
              status: params.status,
              createdBy: params.createdBy,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            };
            orders.push(order);
            return { recordset: [order] };
          }
          if (q.includes('UPDATE dbo.Orders')) {
            const idx = orders.findIndex((o) => o.id === params.id);
            if (idx === -1) return { recordset: [] };
            orders[idx] = {
              ...orders[idx],
              orderNumber: params.orderNumber,
              customerName: params.customerName,
              productId: params.productId,
              quantity: params.quantity,
              totalAmount: params.totalAmount,
              status: params.status,
              updatedAt: new Date().toISOString(),
            };
            return { recordset: [orders[idx]] };
          }
          if (q.includes('DELETE FROM dbo.Orders')) {
            const idx = orders.findIndex((o) => o.id === params.id);
            if (idx === -1) return { recordset: [] };
            const [deleted] = orders.splice(idx, 1);
            return { recordset: [{ id: deleted.id }] };
          }

          throw new Error(`Unhandled mock SQL query: ${q}`);
        },
      };
    },
  };
}

let server;
let baseUrl;
const tokens = {};

async function api(path, { method = 'GET', token, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();
  return { status: res.status, data };
}

before(async () => {
  const mockDb = createMockDb();
  app.locals.getDb = async () => mockDb;

  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

describe('Auth, Refresh Token, Role Authorization & CRUD APIs', () => {
  it('registers and logs in Admin, Warehouse Manager, and Sales Manager', async () => {
    const users = [
      { key: 'admin', name: 'Alice Admin', email: 'admin@test.com', password: 'Password123', role: 'Admin' },
      { key: 'warehouse', name: 'Bob Warehouse', email: 'warehouse@test.com', password: 'Password123', role: 'Warehouse Manager' },
      { key: 'sales', name: 'Sara Sales', email: 'sales@test.com', password: 'Password123', role: 'Sales Manager' },
    ];

    for (const u of users) {
      const reg = await api('/api/auth/register', { method: 'POST', body: u });
      assert.equal(reg.status, 201);
      assert.equal(reg.data.user.role, u.role);

      const login = await api('/api/auth/login', {
        method: 'POST',
        body: { email: u.email, password: u.password },
      });
      assert.equal(login.status, 200);
      assert.ok(login.data.accessToken);
      assert.ok(login.data.refreshToken);
      tokens[u.key] = {
        accessToken: login.data.accessToken,
        refreshToken: login.data.refreshToken,
      };
    }
  });

  it('rejects unauthenticated access to protected routes and allows valid Bearer token', async () => {
    const noToken = await api('/api/auth/me');
    assert.equal(noToken.status, 401);

    const badToken = await api('/api/auth/me', { token: 'invalid.token.value' });
    assert.equal(badToken.status, 401);

    const valid = await api('/api/auth/me', { token: tokens.admin.accessToken });
    assert.equal(valid.status, 200);
    assert.equal(valid.data.user.role, 'Admin');
  });

  it('rotates refresh token and rejects reuse of old refresh token', async () => {
    const oldRefresh = tokens.sales.refreshToken;
    // Wait 1.1s? Not needed if payload differs or same second, wait: JWT iat/exp are in seconds,
    // so wait 1050ms to guarantee a distinct refreshToken string & hash during rotation test!
    await new Promise((r) => setTimeout(r, 1050));

    const refreshed = await api('/api/auth/refresh', {
      method: 'POST',
      body: { refreshToken: oldRefresh },
    });
    assert.equal(refreshed.status, 200);
    assert.ok(refreshed.data.accessToken);
    assert.ok(refreshed.data.refreshToken);
    assert.notEqual(refreshed.data.refreshToken, oldRefresh);

    // Reusing the old refresh token must fail
    const reused = await api('/api/auth/refresh', {
      method: 'POST',
      body: { refreshToken: oldRefresh },
    });
    assert.equal(reused.status, 401);

    tokens.sales.accessToken = refreshed.data.accessToken;
    tokens.sales.refreshToken = refreshed.data.refreshToken;
  });

  it('enforces role authorization for Admin, Warehouse Manager, and Sales Manager', async () => {
    // Admin route
    assert.equal((await api('/api/roles/admin', { token: tokens.admin.accessToken })).status, 200);
    assert.equal((await api('/api/roles/admin', { token: tokens.warehouse.accessToken })).status, 403);
    assert.equal((await api('/api/roles/admin', { token: tokens.sales.accessToken })).status, 403);

    // Warehouse route
    assert.equal((await api('/api/roles/warehouse', { token: tokens.admin.accessToken })).status, 200);
    assert.equal((await api('/api/roles/warehouse', { token: tokens.warehouse.accessToken })).status, 200);
    assert.equal((await api('/api/roles/warehouse', { token: tokens.sales.accessToken })).status, 403);

    // Sales route
    assert.equal((await api('/api/roles/sales', { token: tokens.admin.accessToken })).status, 200);
    assert.equal((await api('/api/roles/sales', { token: tokens.sales.accessToken })).status, 200);
    assert.equal((await api('/api/roles/sales', { token: tokens.warehouse.accessToken })).status, 403);

    // Shared dashboard
    assert.equal((await api('/api/roles/dashboard', { token: tokens.warehouse.accessToken })).status, 200);
    assert.equal((await api('/api/roles/dashboard', { token: tokens.sales.accessToken })).status, 200);
  });

  it('validates inline schema and enforces RBAC on Products CRUD', async () => {
    // Invalid body rejected by inline productSchema
    const invalid = await api('/api/products', {
      method: 'POST',
      token: tokens.warehouse.accessToken,
      body: { sku: 'SKU-1', price: -5 },
    });
    assert.equal(invalid.status, 400);

    // Sales Manager cannot create product
    const forbiddenCreate = await api('/api/products', {
      method: 'POST',
      token: tokens.sales.accessToken,
      body: { sku: 'SKU-1', name: 'Scanner', category: 'Hardware', price: 50, stock: 10 },
    });
    assert.equal(forbiddenCreate.status, 403);

    // Warehouse Manager can create & update product
    const created = await api('/api/products', {
      method: 'POST',
      token: tokens.warehouse.accessToken,
      body: { sku: 'SKU-1', name: 'Scanner', category: 'Hardware', price: 50, stock: 10 },
    });
    assert.equal(created.status, 201);
    const productId = created.data.product.id;

    // Sales Manager can read products
    const list = await api('/api/products', { token: tokens.sales.accessToken });
    assert.equal(list.status, 200);
    assert.equal(list.data.products.length, 1);

    // Warehouse Manager can update, cannot delete
    const updated = await api(`/api/products/${productId}`, {
      method: 'PUT',
      token: tokens.warehouse.accessToken,
      body: { stock: 25 },
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.data.product.stock, 25);

    const forbiddenDelete = await api(`/api/products/${productId}`, {
      method: 'DELETE',
      token: tokens.warehouse.accessToken,
    });
    assert.equal(forbiddenDelete.status, 403);

    // Admin can delete
    const deleted = await api(`/api/products/${productId}`, {
      method: 'DELETE',
      token: tokens.admin.accessToken,
    });
    assert.equal(deleted.status, 200);
  });

  it('validates inline schema and enforces RBAC on Orders CRUD', async () => {
    // Warehouse Manager cannot access orders
    const forbiddenRead = await api('/api/orders', { token: tokens.warehouse.accessToken });
    assert.equal(forbiddenRead.status, 403);

    // Invalid body rejected by inline orderSchema
    const invalid = await api('/api/orders', {
      method: 'POST',
      token: tokens.sales.accessToken,
      body: { orderNumber: 'ORD-1' },
    });
    assert.equal(invalid.status, 400);

    // Sales Manager can create and update order
    const created = await api('/api/orders', {
      method: 'POST',
      token: tokens.sales.accessToken,
      body: {
        orderNumber: 'ORD-1001',
        customerName: 'Acme Corp',
        productId: 1,
        quantity: 2,
        totalAmount: 100,
      },
    });
    assert.equal(created.status, 201);
    assert.equal(created.data.order.status, 'Pending');
    const orderId = created.data.order.id;

    const updated = await api(`/api/orders/${orderId}`, {
      method: 'PUT',
      token: tokens.sales.accessToken,
      body: { status: 'Shipped' },
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.data.order.status, 'Shipped');

    // Sales Manager cannot delete order; Admin can
    const forbiddenDelete = await api(`/api/orders/${orderId}`, {
      method: 'DELETE',
      token: tokens.sales.accessToken,
    });
    assert.equal(forbiddenDelete.status, 403);

    const deleted = await api(`/api/orders/${orderId}`, {
      method: 'DELETE',
      token: tokens.admin.accessToken,
    });
    assert.equal(deleted.status, 200);
  });

  it('revokes refresh token on logout', async () => {
    const logout = await api('/api/auth/logout', {
      method: 'POST',
      body: { refreshToken: tokens.admin.refreshToken },
    });
    assert.equal(logout.status, 200);

    const refreshAfterLogout = await api('/api/auth/refresh', {
      method: 'POST',
      body: { refreshToken: tokens.admin.refreshToken },
    });
    assert.equal(refreshAfterLogout.status, 401);
  });
});
