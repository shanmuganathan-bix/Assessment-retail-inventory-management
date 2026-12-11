
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { Order, OrderStatus } from '../../types/order.types';
import { initialOrders } from '../../utils/orderData';

import {
    canCancelOrder,
    canUpdateOrderStatus,
} from '../../utils/orderRules';

interface OrdersState {
    orders: Order[];
}

const initialState: OrdersState = {
    orders: initialOrders,
};

const ordersSlice = createSlice({
    name: 'orders',
    initialState,

    reducers: {
        updateOrderStatus: (
            state,
            action: PayloadAction<{
                orderId: number;
                status: OrderStatus;
            }>,
        ) => {
            const order = state.orders.find(
                (item) => item.id === action.payload.orderId,
            );

            if (!order) return;

            if (
                !canUpdateOrderStatus(
                    order.status,
                    action.payload.status,
                )
            ) {
                return;
            }

            order.status = action.payload.status;
        },

        cancelOrder: (
            state,
            action: PayloadAction<number>,
        ) => {
            const order = state.orders.find(
                (item) => item.id === action.payload,
            );

            if (!order || !canCancelOrder(order.status)) {
                return;
            }

            order.status = 'Cancelled';
        },
    },
});

export const {
    updateOrderStatus,
    cancelOrder,
} = ordersSlice.actions;

export default ordersSlice.reducer;
