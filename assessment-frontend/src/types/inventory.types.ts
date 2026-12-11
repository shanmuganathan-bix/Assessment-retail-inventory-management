import type { ProductCategory } from './product.types';

export interface Warehouse {
    id: number;
    name: string;
    code: string;
    location: string;
    status: 'Active' | 'Inactive';
}

export interface Inventory {
    id: number;
    productId: number;
    productName: string;
    sku: string;
    category: ProductCategory;
    warehouseId: number;
    warehouseName: string;
    quantity: number;
    minimumStock: number;
    lastUpdated: string;
}

export type StockMovementType =
    | 'Stock In'
    | 'Stock Out'
    | 'Transfer In'
    | 'Transfer Out';

export interface StockHistory {
    id: number;
    productId: number;
    productName: string;
    sku: string;
    warehouseName: string;
    type: StockMovementType;
    quantity: number;
    reference: string;
    date: string;
    remarks: string;
}

export interface StockTransferFormValues {
    productId: number | '';
    fromWarehouseId: number | '';
    toWarehouseId: number | '';
    quantity: number | '';
    remarks: string;
}