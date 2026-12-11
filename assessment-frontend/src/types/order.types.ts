
export type OrderStatus =
    | 'Pending'
    | 'Processing'
    | 'Shipped'
    | 'Delivered'
    | 'Cancelled';

export interface OrderItem {
    productId: number;
    productName: string;
    sku: string;
    quantity: number;
    unitPrice: number;
    total: number;
}

export interface Order {
    id: number;
    orderNumber: string;
    customerName: string;
    customerEmail: string;
    orderDate: string;
    expectedDelivery: string;
    warehouseName: string;
    items: OrderItem[];
    totalAmount: number;
    status: OrderStatus;
    shippingAddress: string;
    notes: string;
}
