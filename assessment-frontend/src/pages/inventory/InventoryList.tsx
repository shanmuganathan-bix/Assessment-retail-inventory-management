import { useMemo, useState } from 'react';

import {
    Box,
    MenuItem,
    Stack,
    TextField,
    Typography,
} from '@mui/material';

import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import DataTable from '../../components/common/DataTable';
import StatusChip from '../../components/common/StatusChip';

import type { DataTableColumn } from '../../components/common/DataTable';
import type { Inventory } from '../../types/inventory.types';

// import { initialInventory, initialWarehouses } from '../../utils/inventoryData';

import { useAppSelector } from '../../redux/hooks';
import { initialWarehouses } from '../../utils/inventoryData';

const InventoryList = () => {
    const inventory = useAppSelector(
        (state) => state.inventory.inventory,
    );
    const [search, setSearch] = useState('');
    const [warehouseFilter, setWarehouseFilter] = useState('All');
    const [stockFilter, setStockFilter] = useState('All');

    const filteredInventory = useMemo(() => {
        return inventory.filter((item) => {
            const searchMatch =
                item.productName.toLowerCase().includes(search.toLowerCase()) ||
                item.sku.toLowerCase().includes(search.toLowerCase());

            const warehouseMatch =
                warehouseFilter === 'All' ||
                String(item.warehouseId) === warehouseFilter;

            const isLowStock = item.quantity <= item.minimumStock;

            const stockMatch =
                stockFilter === 'All' ||
                (stockFilter === 'Low Stock' && isLowStock) ||
                (stockFilter === 'Available' && !isLowStock);

            return searchMatch && warehouseMatch && stockMatch;
        });
    }, [inventory, search, warehouseFilter, stockFilter]);

    const totalStock = inventory.reduce(
        (total, item) => total + item.quantity,
        0,
    );

    const lowStockCount = inventory.filter(
        (item) => item.quantity <= item.minimumStock,
    ).length;

    const columns: DataTableColumn<Inventory>[] = [
        {
            id: 'productName',
            label: 'Product',
            render: (item) => (
                <Box>
                    <Typography fontWeight={600} fontSize={13}>
                        {item.productName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        {item.sku}
                    </Typography>
                </Box>
            ),
        },
        {
            id: 'category',
            label: 'Category',
        },
        {
            id: 'warehouseName',
            label: 'Warehouse',
        },
        {
            id: 'quantity',
            label: 'Available Stock',
            align: 'center',
            render: (item) => (
                <Typography
                    fontWeight={700}
                    color={
                        item.quantity <= item.minimumStock
                            ? 'error.main'
                            : 'success.main'
                    }
                >
                    {item.quantity}
                </Typography>
            ),
        },
        {
            id: 'minimumStock',
            label: 'Minimum Stock',
            align: 'center',
        },
        {
            id: 'stockStatus',
            label: 'Stock Status',
            align: 'center',
            render: (item) => (
                <StatusChip
                    status={
                        item.quantity <= item.minimumStock
                            ? 'Low Stock'
                            : 'Available'
                    }
                />
            ),
        },
        {
            id: 'lastUpdated',
            label: 'Last Updated',
            render: (item) =>
                new Date(item.lastUpdated).toLocaleDateString('en-IN'),
        },
    ];

    return (
        <Box>
            <PageHeader
                title="Warehouse Inventory"
                description="Monitor product stock levels across all warehouses."
            />

            {/* Summary Cards */}
            <Box
                display="grid"
                gridTemplateColumns={{
                    xs: '1fr',
                    sm: 'repeat(2, 1fr)',
                }}
                gap={2}
                mb={3}
            >
                <Box
                    p={2}
                    bgcolor="background.paper"
                    border="1px solid"
                    borderColor="divider"
                    borderRadius={2}
                    display="flex"
                    alignItems="center"
                    gap={2}
                >
                    <Inventory2OutlinedIcon color="primary" fontSize="large" />
                    <Box>
                        <Typography variant="body2" color="text.secondary">
                            Total Stock Units
                        </Typography>
                        <Typography variant="h5" fontWeight={700}>
                            {totalStock.toLocaleString('en-IN')}
                        </Typography>
                    </Box>
                </Box>

                <Box
                    p={2}
                    bgcolor="background.paper"
                    border="1px solid"
                    borderColor="divider"
                    borderRadius={2}
                    display="flex"
                    alignItems="center"
                    gap={2}
                >
                    <WarningAmberIcon color="warning" fontSize="large" />
                    <Box>
                        <Typography variant="body2" color="text.secondary">
                            Low Stock Records
                        </Typography>
                        <Typography variant="h5" fontWeight={700}>
                            {lowStockCount}
                        </Typography>
                    </Box>
                </Box>
            </Box>

            {/* Filters */}
            <Box
                p={2}
                mb={2}
                bgcolor="background.paper"
                border="1px solid"
                borderColor="divider"
                borderRadius={2}
            >
                <Stack
                    direction={{ xs: 'column', md: 'row' }}
                    spacing={2}
                >
                    <SearchBar
                        value={search}
                        onChange={setSearch}
                        placeholder="Search product or SKU"
                    />

                    <TextField
                        select
                        size="small"
                        label="Warehouse"
                        value={warehouseFilter}
                        onChange={(event) => setWarehouseFilter(event.target.value)}
                        sx={{ minWidth: 200 }}
                    >
                        <MenuItem value="All">All Warehouses</MenuItem>
                        {initialWarehouses?.map((warehouse) => (
                            <MenuItem
                                key={warehouse.id}
                                value={String(warehouse.id)}
                            >
                                {warehouse.name}
                            </MenuItem>
                        ))}
                    </TextField>

                    <TextField
                        select
                        size="small"
                        label="Stock Status"
                        value={stockFilter}
                        onChange={(event) => setStockFilter(event.target.value)}
                        sx={{ minWidth: 160 }}
                    >
                        <MenuItem value="All">All Stock</MenuItem>
                        <MenuItem value="Low Stock">Low Stock</MenuItem>
                        <MenuItem value="Available">Available</MenuItem>
                    </TextField>
                </Stack>
            </Box>

            <Typography variant="body2" color="text.secondary" mb={1}>
                Showing {filteredInventory.length} inventory records
            </Typography>

            <DataTable
                columns={columns}
                rows={filteredInventory}
                getRowId={(item) => item.id}
            />
        </Box>
    );
};

export default InventoryList;