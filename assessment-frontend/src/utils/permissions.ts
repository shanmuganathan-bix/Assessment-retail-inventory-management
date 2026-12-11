
import type { UserRole } from '../types/auth.types';
import type { MenuItem } from './constants';

export const getAccessibleMenuItems = (
    role: UserRole,
    menuItems: MenuItem[]
): MenuItem[] => {
    return menuItems.filter((item) =>
        item.allowedRoles.includes(role)
    );
};

export const hasRoleAccess = (
    userRole: UserRole,
    allowedRoles: UserRole[]
): boolean => {
    return allowedRoles.includes(userRole);
};

// Product permissions
export const canManageProducts = (role: UserRole): boolean => {
    return role === 'Admin';
};

// Inventory permissions
export const canManageInventory = (role: UserRole): boolean => {
    return role === 'Admin' || role === 'Warehouse Manager';
};

// Order permissions
export const canManageOrders = (role: UserRole): boolean => {
    return role === 'Admin' || role === 'Sales Manager';
};

// Report permissions
export const canViewStockReport = (role: UserRole): boolean => {
    return role === 'Admin' || role === 'Warehouse Manager';
};

export const canViewOrderReport = (role: UserRole): boolean => {
    return role === 'Admin' || role === 'Sales Manager';
};
