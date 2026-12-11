
import type { OrderStatus } from '../types/order.types';

export const getNextOrderStatuses = (
    currentStatus: OrderStatus,
): OrderStatus[] => {
    switch (currentStatus) {
        case 'Pending':
            return ['Processing'];

        case 'Processing':
            return ['Shipped'];

        case 'Shipped':
            return ['Delivered'];

        case 'Delivered':
        case 'Cancelled':
            return [];

        default:
            return [];
    }
};

export const canCancelOrder = (
    status: OrderStatus,
): boolean => {
    return status === 'Pending' || status === 'Processing';
};

export const canUpdateOrderStatus = (
    currentStatus: OrderStatus,
    newStatus: OrderStatus,
): boolean => {
    return getNextOrderStatuses(currentStatus).includes(newStatus);
};
