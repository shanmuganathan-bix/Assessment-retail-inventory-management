
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type {
    Inventory,
    StockHistory,
    StockTransferFormValues,
} from '../../types/inventory.types';

import {
    initialInventory,
    initialStockHistory,
} from '../../utils/inventoryData';

interface InventoryState {
    inventory: Inventory[];
    history: StockHistory[];
}

interface StockTransferPayload {
    values: StockTransferFormValues;
    warehouses: { id: number; name: string }[];
    date: string;
    reference: string;
}

const initialState: InventoryState = {
    inventory: initialInventory,
    history: initialStockHistory,
};

const inventorySlice = createSlice({
    name: 'inventory',
    initialState,

    reducers: {
        transferStock: (
            state,
            action: PayloadAction<StockTransferPayload>,
        ) => {
            const {
                values,
                warehouses,
                date,
                reference,
            } = action.payload;

            const productId = Number(values.productId);
            const fromWarehouseId = Number(values.fromWarehouseId);
            const toWarehouseId = Number(values.toWarehouseId);
            const quantity = Number(values.quantity);

            // Validate transfer values.
            if (
                !Number.isInteger(productId) ||
                productId <= 0 ||
                !Number.isInteger(fromWarehouseId) ||
                fromWarehouseId <= 0 ||
                !Number.isInteger(toWarehouseId) ||
                toWarehouseId <= 0 ||
                !Number.isInteger(quantity) ||
                quantity <= 0 ||
                fromWarehouseId === toWarehouseId
            ) {
                return;
            }

            const source = state.inventory.find(
                (item) =>
                    item.productId === productId &&
                    item.warehouseId === fromWarehouseId,
            );

            if (!source || source.quantity < quantity) {
                return;
            }

            const destination = state.inventory.find(
                (item) =>
                    item.productId === productId &&
                    item.warehouseId === toWarehouseId,
            );

            const sourceWarehouse = warehouses.find(
                (item) => item.id === fromWarehouseId,
            );

            const destinationWarehouse = warehouses.find(
                (item) => item.id === toWarehouseId,
            );

            if (!sourceWarehouse || !destinationWarehouse) {
                return;
            }

            // Deduct stock from source warehouse.
            source.quantity -= quantity;
            source.lastUpdated = date;

            // Add stock to destination warehouse.
            if (destination) {
                destination.quantity += quantity;
                destination.lastUpdated = date;
            } else {
                const nextInventoryId =
                    Math.max(
                        0,
                        ...state.inventory.map((item) => item.id),
                    ) + 1;

                state.inventory.push({
                    ...source,
                    id: nextInventoryId,
                    warehouseId: toWarehouseId,
                    warehouseName: destinationWarehouse.name,
                    quantity,
                    lastUpdated: date,
                });
            }

            // Generate the next history IDs.
            const nextHistoryId =
                Math.max(
                    0,
                    ...state.history.map((item) => item.id),
                ) + 1;

            // Record transfer out.
            state.history.unshift({
                id: nextHistoryId,
                productId,
                productName: source.productName,
                sku: source.sku,
                warehouseName: sourceWarehouse.name,
                type: 'Transfer Out',
                quantity,
                reference,
                date,
                remarks:
                    values.remarks ||
                    `Transferred to ${destinationWarehouse.name}`,
            });

            // Record transfer in.
            state.history.unshift({
                id: nextHistoryId + 1,
                productId,
                productName: source.productName,
                sku: source.sku,
                warehouseName: destinationWarehouse.name,
                type: 'Transfer In',
                quantity,
                reference,
                date,
                remarks:
                    values.remarks ||
                    `Received from ${sourceWarehouse.name}`,
            });
        },
    },
});

export const { transferStock } = inventorySlice.actions;

export default inventorySlice.reducer;
