export interface DashboardSummary {
    totalProducts: number;
    totalStock: number;
    pendingOrders: number;
    lowStockProducts: number;
}

export interface WarehouseStock {
    warehouse: string;
    stock: number;
}

export interface StockCategory {
    name: string;
    value: number;
}

export interface RecentOrder {
    id: string;
    customer: string;
    date: string;
    amount: number;
    status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
}

export interface LowStockProduct {
    id: number;
    name: string;
    sku: string;
    warehouse: string;
    currentStock: number;
    minimumStock: number;
}