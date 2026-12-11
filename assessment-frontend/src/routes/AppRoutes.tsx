
import {
    Routes,
    Route,
    Navigate,
} from 'react-router-dom';

import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';

import ProtectedRoute from './ProtectedRoute';

import {
    ROUTES,
    ALL_ROLES,
} from '../utils/constants';

import Login from '../pages/auth/Login';
import Dashboard from '../pages/dashboard/Dashboard';
import MainLayout from '../components/layout/MainLayout';

import InventoryList from '../pages/inventory/InventoryList';
import ProductList from '../pages/products/ProductList';
import StockTransfer from '../pages/inventory/StockTransfer';
import StockHistory from '../pages/inventory/StockHistory';

import OrderList from '../pages/orders/OrderList';
import OrderDetails from '../pages/orders/OrderDetails';

import StockReport from '../pages/reports/StockReport';
import OrderReport from '../pages/reports/OrderReport';

import type { UserRole } from '../types/auth.types';
import { useAppSelector } from '../redux/hooks';

function PlaceholderPage({
    title,
}: {
    title: string;
}) {
    return (
        <Box
            sx={{
                backgroundColor: '#ffffff',
                borderRadius: 3,
                p: 3,
                minHeight: 250,
                border: '1px solid #e8ebf0',
            }}
        >
            <Typography variant="h5" fontWeight={700}>
                {title}
            </Typography>

            <Typography
                color="text.secondary"
                sx={{ mt: 1 }}
            >
                This module will be implemented next.
            </Typography>
        </Box>
    );
}

interface RouteConfig {
    path: string;
    title: string;
    allowedRoles: UserRole[];
}

const moduleRoutes: RouteConfig[] = [
    {
        path: ROUTES.DASHBOARD,
        title: 'Dashboard',
        allowedRoles: ALL_ROLES,
    },
    {
        path: ROUTES.PRODUCTS,
        title: 'Products',
        allowedRoles: ALL_ROLES,
    },
    {
        path: ROUTES.INVENTORY,
        title: 'Warehouse Inventory',
        allowedRoles: ['Admin', 'Warehouse Manager'],
    },
    {
        path: ROUTES.STOCK_TRANSFER,
        title: 'Stock Transfer',
        allowedRoles: ['Admin', 'Warehouse Manager'],
    },
    {
        path: ROUTES.STOCK_HISTORY,
        title: 'Stock History',
        allowedRoles: ['Admin', 'Warehouse Manager'],
    },
    {
        path: ROUTES.ORDERS,
        title: 'Orders',
        allowedRoles: ALL_ROLES,
    },
    {
        path: ROUTES.STOCK_REPORT,
        title: 'Stock Report',
        allowedRoles: ['Admin', 'Warehouse Manager'],
    },
    {
        path: ROUTES.ORDER_REPORT,
        title: 'Order Report',
        allowedRoles: ['Admin', 'Sales Manager'],
    },
    {
        path: ROUTES.ORDER_DETAILS,
        title: 'Order Details',
        allowedRoles: ALL_ROLES,
    },
];

// Map route paths to their corresponding page components.
const routeElements: Record<string, ReactNode> = {
    [ROUTES.DASHBOARD]: <Dashboard />,
    [ROUTES.PRODUCTS]: <ProductList />,
    [ROUTES.INVENTORY]: <InventoryList />,
    [ROUTES.STOCK_TRANSFER]: <StockTransfer />,
    [ROUTES.STOCK_HISTORY]: <StockHistory />,
    [ROUTES.ORDERS]: <OrderList />,
    [ROUTES.ORDER_DETAILS]: <OrderDetails />,
    [ROUTES.STOCK_REPORT]: <StockReport />,
    [ROUTES.ORDER_REPORT]: <OrderReport />,
};

function AppRoutes() {
    const isAuthenticated = useAppSelector(
        (state) => state.auth.isAuthenticated
    );

    return (
        <Routes>
            {/* Public route */}
            <Route
                path={ROUTES.LOGIN}
                element={
                    isAuthenticated
                        ? <Navigate to={ROUTES.DASHBOARD} replace />
                        : <Login />
                }
            />

            {/* Protected application routes */}
            <Route element={<ProtectedRoute />}>
                <Route element={<MainLayout />}>
                    {moduleRoutes.map((route) => (
                        <Route
                            key={route.path}
                            element={
                                <ProtectedRoute
                                    allowedRoles={route.allowedRoles}
                                />
                            }
                        >
                            <Route
                                path={route.path}
                                element={
                                    routeElements[route.path] ??
                                    <PlaceholderPage title={route.title} />
                                }
                            />
                        </Route>
                    ))}
                </Route>
            </Route>

            {/* Default route */}
            <Route
                path="/"
                element={
                    <Navigate
                        to={
                            isAuthenticated
                                ? ROUTES.DASHBOARD
                                : ROUTES.LOGIN
                        }
                        replace
                    />
                }
            />

            {/* Unknown routes */}
            <Route
                path="*"
                element={
                    <Navigate
                        to={
                            isAuthenticated
                                ? ROUTES.DASHBOARD
                                : ROUTES.LOGIN
                        }
                        replace
                    />
                }
            />
        </Routes>
    );
}

export default AppRoutes;
