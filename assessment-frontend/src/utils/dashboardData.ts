import type {
    DashboardSummary,
    WarehouseStock,
    StockCategory,
    RecentOrder,
    LowStockProduct,
} from '../types/dashboard.types';

export const dashboardSummary: DashboardSummary = {
    totalProducts: 1250,
    totalStock: 18450,
    pendingOrders: 86,
    lowStockProducts: 12,
};

export const warehouseStock: WarehouseStock[] = [
    { warehouse: 'Chennai', stock: 5200 },
    { warehouse: 'Coimbatore', stock: 3800 },
    { warehouse: 'Bangalore', stock: 4200 },
    { warehouse: 'Hyderabad', stock: 2900 },
    { warehouse: 'Mumbai', stock: 2350 },
];

export const stockCategories: StockCategory[] = [
    { name: 'Electronics', value: 6200 },
    { name: 'Clothing', value: 4800 },
    { name: 'Furniture', value: 3200 },
    { name: 'Accessories', value: 2450 },
    { name: 'Others', value: 1800 },
];

export const recentOrders: RecentOrder[] = [
    {
        id: 'ORD-1001',
        customer: 'Reliance Retail',
        date: '10 Dec 2026',
        amount: 45000,
        status: 'Pending',
    },
    {
        id: 'ORD-1002',
        customer: 'ABC Enterprises',
        date: '09 Dec 2026',
        amount: 32500,
        status: 'Processing',
    },
    {
        id: 'ORD-1003',
        customer: 'Global Traders',
        date: '09 Dec 2026',
        amount: 78500,
        status: 'Shipped',
    },
    {
        id: 'ORD-1004',
        customer: 'Metro Stores',
        date: '08 Dec 2026',
        amount: 21500,
        status: 'Delivered',
    },
    {
        id: 'ORD-1005',
        customer: 'Prime Distributors',
        date: '08 Dec 2026',
        amount: 56000,
        status: 'Pending',
    },
];

export const lowStockProducts: LowStockProduct[] = [
    {
        id: 1,
        name: 'Wireless Mouse',
        sku: 'ELEC-001',
        warehouse: 'Chennai',
        currentStock: 8,
        minimumStock: 20,
    },
    {
        id: 2,
        name: 'Bluetooth Keyboard',
        sku: 'ELEC-002',
        warehouse: 'Coimbatore',
        currentStock: 5,
        minimumStock: 15,
    },
    {
        id: 3,
        name: 'USB-C Cable',
        sku: 'ACC-001',
        warehouse: 'Bangalore',
        currentStock: 10,
        minimumStock: 25,
    },
    {
        id: 4,
        name: 'Laptop Stand',
        sku: 'ACC-002',
        warehouse: 'Hyderabad',
        currentStock: 3,
        minimumStock: 12,
    },
];