
import { useMemo, useState } from 'react';

import {
    Box,
    Card,
    CardContent,
    Chip,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TablePagination,
    TableRow,
    TextField,
    Typography,
} from '@mui/material';

import type { SelectChangeEvent } from '@mui/material';

import PageHeader from '../../components/common/PageHeader';
import { useAppSelector } from '../../redux/hooks';
import { initialWarehouses } from '../../utils/inventoryData';

import type {
    StockHistory as StockHistoryRecord,
    StockMovementType,
} from '../../types/inventory.types';

const MOVEMENT_TYPES: StockMovementType[] = [
    'Stock In',
    'Stock Out',
    'Transfer In',
    'Transfer Out',
];

const StockHistory = () => {
    const history = useAppSelector(
        (state) => state.inventory.history,
    );

    const [search, setSearch] = useState('');
    const [warehouseFilter, setWarehouseFilter] = useState('All');
    const [movementFilter, setMovementFilter] = useState('All');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);

    const filteredHistory = useMemo(() => {
        return history.filter((item: StockHistoryRecord) => {
            const searchValue = search.toLowerCase();

            const matchesSearch =
                item.productName.toLowerCase().includes(searchValue) ||
                item.sku.toLowerCase().includes(searchValue) ||
                item.reference.toLowerCase().includes(searchValue);

            const matchesWarehouse =
                warehouseFilter === 'All' ||
                item.warehouseName === warehouseFilter;

            const matchesMovement =
                movementFilter === 'All' ||
                item.type === movementFilter;

            return (
                matchesSearch &&
                matchesWarehouse &&
                matchesMovement
            );
        });
    }, [history, search, warehouseFilter, movementFilter]);

    const paginatedHistory = filteredHistory.slice(
        page * rowsPerPage,
        page * rowsPerPage + rowsPerPage,
    );

    const getMovementColor = (
        type: StockMovementType,
    ): 'success' | 'warning' | 'info' => {
        switch (type) {
            case 'Stock In':
            case 'Transfer In':
                return 'success';

            case 'Stock Out':
                return 'warning';

            case 'Transfer Out':
                return 'info';

            default:
                return 'info';
        }
    };

    const handleSearch = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        setSearch(event.target.value);
        setPage(0);
    };

    const handleWarehouseChange = (
        event: SelectChangeEvent,
    ) => {
        setWarehouseFilter(event.target.value);
        setPage(0);
    };

    const handleMovementChange = (
        event: SelectChangeEvent,
    ) => {
        setMovementFilter(event.target.value);
        setPage(0);
    };

    const handleRowsPerPageChange = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        setRowsPerPage(Number(event.target.value));
        setPage(0);
    };

    const movementCounts = {
        stockIn: history.filter((item) => item.type === 'Stock In').length,
        stockOut: history.filter((item) => item.type === 'Stock Out').length,
        transferIn: history.filter((item) => item.type === 'Transfer In').length,
        transferOut: history.filter((item) => item.type === 'Transfer Out').length,
    };

    return (
        <Box>
            <PageHeader
                title="Stock History"
                description="Track all stock movements across your warehouses."
            />

            {/* Summary Cards */}
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                        xs: '1fr',
                        sm: 'repeat(2, 1fr)',
                        lg: 'repeat(4, 1fr)',
                    },
                    gap: 2,
                    mb: 3,
                }}
            >
                <Card>
                    <CardContent>
                        <Typography color="text.secondary" variant="body2">
                            Stock In
                        </Typography>
                        <Typography variant="h4" fontWeight={600} color="success.main">
                            {movementCounts.stockIn}
                        </Typography>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent>
                        <Typography color="text.secondary" variant="body2">
                            Stock Out
                        </Typography>
                        <Typography variant="h4" fontWeight={600} color="warning.main">
                            {movementCounts.stockOut}
                        </Typography>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent>
                        <Typography color="text.secondary" variant="body2">
                            Transfer In
                        </Typography>
                        <Typography variant="h4" fontWeight={600} color="success.main">
                            {movementCounts.transferIn}
                        </Typography>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent>
                        <Typography color="text.secondary" variant="body2">
                            Transfer Out
                        </Typography>
                        <Typography variant="h4" fontWeight={600} color="info.main">
                            {movementCounts.transferOut}
                        </Typography>
                    </CardContent>
                </Card>
            </Box>

            {/* Filters */}
            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <Stack
                        direction={{ xs: 'column', md: 'row' }}
                        spacing={2}
                    >
                        <TextField
                            fullWidth
                            size="small"
                            label="Search"
                            placeholder="Search product, SKU or reference"
                            value={search}
                            onChange={handleSearch}
                        />

                        <FormControl fullWidth size="small">
                            <InputLabel>Warehouse</InputLabel>
                            <Select
                                value={warehouseFilter}
                                label="Warehouse"
                                onChange={handleWarehouseChange}
                            >
                                <MenuItem value="All">All Warehouses</MenuItem>

                                {initialWarehouses.map((warehouse) => (
                                    <MenuItem
                                        key={warehouse.id}
                                        value={warehouse.name}
                                    >
                                        {warehouse.name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControl fullWidth size="small">
                            <InputLabel>Movement Type</InputLabel>
                            <Select
                                value={movementFilter}
                                label="Movement Type"
                                onChange={handleMovementChange}
                            >
                                <MenuItem value="All">All Movements</MenuItem>

                                {MOVEMENT_TYPES.map((type) => (
                                    <MenuItem key={type} value={type}>
                                        {type}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Stack>
                </CardContent>
            </Card>

            {/* History Table */}
            <Card>
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Product</TableCell>
                                <TableCell>SKU</TableCell>
                                <TableCell>Warehouse</TableCell>
                                <TableCell>Movement</TableCell>
                                <TableCell align="right">Quantity</TableCell>
                                <TableCell>Reference</TableCell>
                                <TableCell>Date</TableCell>
                                <TableCell>Remarks</TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {paginatedHistory.length > 0 ? (
                                paginatedHistory.map((item) => (
                                    <TableRow key={item.id} hover>
                                        <TableCell>
                                            <Typography fontWeight={500} variant="body2">
                                                {item.productName}
                                            </Typography>
                                        </TableCell>

                                        <TableCell>{item.sku}</TableCell>

                                        <TableCell>{item.warehouseName}</TableCell>

                                        <TableCell>
                                            <Chip
                                                label={item.type}
                                                color={getMovementColor(item.type)}
                                                size="small"
                                            />
                                        </TableCell>

                                        <TableCell align="right">
                                            <Typography fontWeight={600}>
                                                {item.type === 'Stock Out' ||
                                                    item.type === 'Transfer Out'
                                                    ? `-${item.quantity}`
                                                    : `+${item.quantity}`}
                                            </Typography>
                                        </TableCell>

                                        <TableCell>{item.reference}</TableCell>

                                        <TableCell>{item.date}</TableCell>

                                        <TableCell>
                                            <Typography
                                                variant="body2"
                                                color="text.secondary"
                                                sx={{ maxWidth: 200 }}
                                            >
                                                {item.remarks || '-'}
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={8} align="center">
                                        <Typography color="text.secondary" py={3}>
                                            No stock history found.
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>

                <TablePagination
                    component="div"
                    count={filteredHistory.length}
                    page={page}
                    onPageChange={(_, newPage) => setPage(newPage)}
                    rowsPerPage={rowsPerPage}
                    onRowsPerPageChange={handleRowsPerPageChange}
                    rowsPerPageOptions={[5, 10, 25]}
                />
            </Card>
        </Box>
    );
};

export default StockHistory;
