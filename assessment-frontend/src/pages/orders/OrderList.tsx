
import { useMemo, useState } from 'react';

import {
    Box,
    Card,
    CardContent,
    Chip,
    FormControl,
    IconButton,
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
    Tooltip,
    Typography,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import type { SelectChangeEvent } from '@mui/material';

import {
    Visibility,
    CancelOutlined,
} from '@mui/icons-material';

import PageHeader from '../../components/common/PageHeader';
import ConfirmDialog from '../../components/common/ConfirmDialog';

import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import {
    cancelOrder,
    updateOrderStatus,
} from '../../redux/slices/ordersSlice';

import type {
    Order,
    OrderStatus,
} from '../../types/order.types';

import { ORDER_STATUSES } from '../../utils/orderData';
import {
    canCancelOrder,
    getNextOrderStatuses,
} from '../../utils/orderRules';

const OrderList = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    const orders = useAppSelector(
        (state) => state.orders.orders,
    );

    const user = useAppSelector(
        (state) => state.auth.user,
    );

    const canManageOrders =
        user?.role === 'Admin' ||
        user?.role === 'Sales Manager';

    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [warehouseFilter, setWarehouseFilter] = useState('All');

    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);

    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [cancelDialogOpen, setCancelDialogOpen] = useState(false);

    const filteredOrders = useMemo(() => {
        return orders.filter((order) => {
            const searchValue = search.toLowerCase();

            const matchesSearch =
                order.orderNumber.toLowerCase().includes(searchValue) ||
                order.customerName.toLowerCase().includes(searchValue) ||
                order.customerEmail.toLowerCase().includes(searchValue);

            const matchesStatus =
                statusFilter === 'All' ||
                order.status === statusFilter;

            const matchesWarehouse =
                warehouseFilter === 'All' ||
                order.warehouseName === warehouseFilter;

            return (
                matchesSearch &&
                matchesStatus &&
                matchesWarehouse
            );
        });
    }, [orders, search, statusFilter, warehouseFilter]);

    const paginatedOrders = filteredOrders.slice(
        page * rowsPerPage,
        page * rowsPerPage + rowsPerPage,
    );

    const warehouses = [
        ...new Set(orders.map((order) => order.warehouseName)),
    ];

    const summary = {
        total: orders.length,
        pending: orders.filter((order) => order.status === 'Pending').length,
        processing: orders.filter((order) => order.status === 'Processing').length,
        completed: orders.filter((order) => order.status === 'Delivered').length,
    };

    const handleStatusChange = (
        orderId: number,
        event: SelectChangeEvent,
    ) => {
        dispatch(
            updateOrderStatus({
                orderId,
                status: event.target.value as OrderStatus,
            }),
        );
    };

    const handleCancelOrder = () => {
        if (selectedOrder) {
            dispatch(cancelOrder(selectedOrder.id));
        }

        setCancelDialogOpen(false);
        setSelectedOrder(null);
    };

    const handleSearchChange = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        setSearch(event.target.value);
        setPage(0);
    };

    const handleStatusFilterChange = (
        event: SelectChangeEvent,
    ) => {
        setStatusFilter(event.target.value);
        setPage(0);
    };

    const handleWarehouseFilterChange = (
        event: SelectChangeEvent,
    ) => {
        setWarehouseFilter(event.target.value);
        setPage(0);
    };

    const handleRowsPerPageChange = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        setRowsPerPage(Number(event.target.value));
        setPage(0);
    };

    const getStatusColor = (
        status: OrderStatus,
    ): 'default' | 'warning' | 'info' | 'success' | 'error' => {
        switch (status) {
            case 'Pending':
                return 'warning';
            case 'Processing':
                return 'info';
            case 'Shipped':
                return 'info';
            case 'Delivered':
                return 'success';
            case 'Cancelled':
                return 'error';
            default:
                return 'default';
        }
    };

    return (
        <Box>
            <PageHeader
                title="Orders"
                description="View and manage customer orders."
            />

            {/* Summary */}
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
                {[
                    { label: 'Total Orders', value: summary.total },
                    { label: 'Pending Orders', value: summary.pending },
                    { label: 'Processing Orders', value: summary.processing },
                    { label: 'Delivered Orders', value: summary.completed },
                ].map((item) => (
                    <Card key={item.label}>
                        <CardContent>
                            <Typography variant="body2" color="text.secondary">
                                {item.label}
                            </Typography>

                            <Typography variant="h4" fontWeight={600}>
                                {item.value}
                            </Typography>
                        </CardContent>
                    </Card>
                ))}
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
                            label="Search Orders"
                            placeholder="Order number or customer"
                            value={search}
                            onChange={handleSearchChange}
                        />

                        <FormControl fullWidth size="small">
                            <InputLabel>Status</InputLabel>
                            <Select
                                value={statusFilter}
                                label="Status"
                                onChange={handleStatusFilterChange}
                            >
                                <MenuItem value="All">All Statuses</MenuItem>

                                {ORDER_STATUSES.map((status) => (
                                    <MenuItem key={status} value={status}>
                                        {status}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControl fullWidth size="small">
                            <InputLabel>Warehouse</InputLabel>
                            <Select
                                value={warehouseFilter}
                                label="Warehouse"
                                onChange={handleWarehouseFilterChange}
                            >
                                <MenuItem value="All">All Warehouses</MenuItem>

                                {warehouses.map((warehouse) => (
                                    <MenuItem key={warehouse} value={warehouse}>
                                        {warehouse}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Stack>
                </CardContent>
            </Card>

            {/* Orders Table */}
            <Card>
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Order Number</TableCell>
                                <TableCell>Customer</TableCell>
                                <TableCell>Order Date</TableCell>
                                <TableCell>Warehouse</TableCell>
                                <TableCell align="right">Amount</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell align="center">Actions</TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {paginatedOrders.length > 0 ? (
                                paginatedOrders.map((order) => (
                                    <TableRow key={order.id} hover>
                                        <TableCell>
                                            <Typography fontWeight={600} variant="body2">
                                                {order.orderNumber}
                                            </Typography>
                                        </TableCell>

                                        <TableCell>
                                            <Typography variant="body2" fontWeight={500}>
                                                {order.customerName}
                                            </Typography>

                                            <Typography variant="caption" color="text.secondary">
                                                {order.customerEmail}
                                            </Typography>
                                        </TableCell>

                                        <TableCell>{order.orderDate}</TableCell>

                                        <TableCell>{order.warehouseName}</TableCell>

                                        <TableCell align="right">
                                            ₹{order.totalAmount.toLocaleString('en-IN')}
                                        </TableCell>

                                        <TableCell>
                                            <Chip
                                                label={order.status}
                                                color={getStatusColor(order.status)}
                                                size="small"
                                            />
                                        </TableCell>


                                        <TableCell align="center">
                                            <Stack
                                                direction="row"
                                                spacing={0.5}
                                                justifyContent="center"
                                                alignItems="center"
                                            >
                                                {/* View Order */}
                                                <Tooltip title="View Order">
                                                    <IconButton
                                                        size="small"
                                                        color="primary"
                                                        onClick={() => navigate(`/orders/${order.id}`)}
                                                    >
                                                        <Visibility fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>

                                                {/* Update Status */}
                                                {canManageOrders &&
                                                    getNextOrderStatuses(order.status).length > 0 && (
                                                        <Tooltip title="Update Status">
                                                            <FormControl size="small" sx={{ minWidth: 120 }}>
                                                                <Select
                                                                    value={order.status}
                                                                    onChange={(event) =>
                                                                        handleStatusChange(order.id, event)
                                                                    }
                                                                    size="small"
                                                                >
                                                                    <MenuItem value={order.status} disabled>
                                                                        {order.status}
                                                                    </MenuItem>

                                                                    {getNextOrderStatuses(order.status).map((status) => (
                                                                        <MenuItem key={status} value={status}>
                                                                            {status}
                                                                        </MenuItem>
                                                                    ))}
                                                                </Select>
                                                            </FormControl>
                                                        </Tooltip>
                                                    )}

                                                {/* Cancel Order */}
                                                {canManageOrders && canCancelOrder(order.status) && (
                                                    <Tooltip title="Cancel Order">
                                                        <IconButton
                                                            size="small"
                                                            color="error"
                                                            onClick={() => {
                                                                setSelectedOrder(order);
                                                                setCancelDialogOpen(true);
                                                            }}
                                                        >
                                                            <CancelOutlined fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                )}
                                            </Stack>
                                        </TableCell>

                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={7} align="center">
                                        <Typography color="text.secondary" py={3}>
                                            No orders found.
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>

                <TablePagination
                    component="div"
                    count={filteredOrders.length}
                    page={page}
                    onPageChange={(_, newPage) => setPage(newPage)}
                    rowsPerPage={rowsPerPage}
                    onRowsPerPageChange={handleRowsPerPageChange}
                    rowsPerPageOptions={[5, 10, 25]}
                />
            </Card>

            {/* Cancel Confirmation */}
            <ConfirmDialog
                open={cancelDialogOpen}
                title="Cancel Order"
                message={`Are you sure you want to cancel order ${selectedOrder?.orderNumber}?`}
                onConfirm={handleCancelOrder}
                onCancel={() => {
                    setCancelDialogOpen(false);
                    setSelectedOrder(null);
                }}
            />

            {/* Temporary order selection feedback
            {selectedOrder && !cancelDialogOpen && (
                <Box
                    sx={{
                        mt: 2,
                        display: 'flex',
                        justifyContent: 'flex-end',
                    }}
                >
                    <Button
                        size="small"
                        onClick={() => setSelectedOrder(null)}
                    >
                        Close selection
                    </Button>
                </Box>
            )} */}
        </Box>
    );
};

export default OrderList;
