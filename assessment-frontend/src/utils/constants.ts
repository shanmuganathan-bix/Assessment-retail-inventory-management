
import type { UserRole } from '../types/auth.types';
import type { ProductCategory } from '../types/product.types';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
    'Electronics',
    'Clothing',
    'Furniture',
    'Accessories',
    'Others',
];

export const INVENTORY_PAGE_SIZE = 5;

export const STOCK_MOVEMENT_TYPES = [
    'Stock In',
    'Stock Out',
    'Transfer In',
    'Transfer Out',
] as const;

export const PRODUCT_STATUSES = ['Active', 'Inactive'] as const;

export const PRODUCT_PAGE_SIZE = 5;

export const APP_NAME = 'Assessment Retail';

// Application routes
export const ROUTES = {
    LOGIN: '/login',
    DASHBOARD: '/dashboard',
    PRODUCTS: '/products',
    INVENTORY: '/inventory',
    STOCK_TRANSFER: '/transfer',
    STOCK_HISTORY: '/history',
    ORDERS: '/orders',
    REPORTS: '/reports',
    STOCK_REPORT: '/reports/stock',
    ORDER_REPORT: '/reports/orders',
    ORDER_DETAILS: '/orders/:orderId',
} as const;

// Application roles
export const ALL_ROLES: UserRole[] = [
    'Admin',
    'Warehouse Manager',
    'Sales Manager',
];

export const INVENTORY_ROLES: UserRole[] = [
    'Admin',
    'Warehouse Manager',
];

export const ORDER_MANAGEMENT_ROLES: UserRole[] = [
    'Admin',
    'Sales Manager',
];

export const REPORT_ROLES: UserRole[] = [
    'Admin',
    'Sales Manager',
];

// Sidebar menu configuration
export interface MenuItem {
    label: string;
    path: string;
    icon: string;
    allowedRoles: UserRole[];
}

export const MENU_ITEMS: MenuItem[] = [
    {
        label: 'Dashboard',
        path: ROUTES.DASHBOARD,
        icon: 'dashboard',
        allowedRoles: ALL_ROLES,
    },
    {
        label: 'Products',
        path: ROUTES.PRODUCTS,
        icon: 'products',
        allowedRoles: ALL_ROLES,
    },
    {
        label: 'Warehouse Inventory',
        path: ROUTES.INVENTORY,
        icon: 'inventory',
        allowedRoles: INVENTORY_ROLES,
    },
    {
        label: 'Stock Transfer',
        path: ROUTES.STOCK_TRANSFER,
        icon: 'transfer',
        allowedRoles: INVENTORY_ROLES,
    },
    {
        label: 'Stock History',
        path: ROUTES.STOCK_HISTORY,
        icon: 'history',
        allowedRoles: INVENTORY_ROLES,
    },
    {
        label: 'Orders',
        path: ROUTES.ORDERS,
        icon: 'orders',
        allowedRoles: ALL_ROLES,
    },
    {
        label: 'Stock Report',
        path: ROUTES.STOCK_REPORT,
        icon: 'stock-report',
        allowedRoles: INVENTORY_ROLES,
    },
    {
        label: 'Order Report',
        path: ROUTES.ORDER_REPORT,
        icon: 'order-report',
        allowedRoles: REPORT_ROLES,
    },
];
