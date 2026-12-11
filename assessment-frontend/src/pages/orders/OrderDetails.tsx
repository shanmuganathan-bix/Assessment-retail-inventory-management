
import { useNavigate, useParams } from 'react-router-dom';

import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    Divider,
    Grid2,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Typography,
} from '@mui/material';

import {
    ArrowBack,
    LocalShipping,
    ShoppingBag,
    Person,
    LocationOn,
} from '@mui/icons-material';

import PageHeader from '../../components/common/PageHeader';
import { useAppSelector } from '../../redux/hooks';

import type { OrderStatus } from '../../types/order.types';

const OrderDetails = () => {
    const navigate = useNavigate();
    const { orderId } = useParams<{ orderId: string }>();

    const orders = useAppSelector(
        (state) => state.orders.orders,
    );

    const order = orders.find(
        (item) => item.id === Number(orderId),
    );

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

    if (!order) {
        return (
            <Box>
                <Button
                    startIcon={<ArrowBack />}
                    onClick={() => navigate('/orders')}
                    sx={{ mb: 2 }}
                >
                    Back to Orders
                </Button>

                <Alert severity="error">
                    Order not found. The order may have been removed or the URL is invalid.
                </Alert>
            </Box>
        );
    }

    const totalQuantity = order.items.reduce(
        (total, item) => total + item.quantity,
        0,
    );

    return (
        <Box>
            <PageHeader
                title="Order Details"
                description={`Complete information for ${order.orderNumber}`}
                action={
                    <Button
                        variant="outlined"
                        startIcon={<ArrowBack />}
                        onClick={() => navigate('/orders')}
                    >
                        Back to Orders
                    </Button>
                }
            />

            {/* Order Summary */}
            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        justifyContent="space-between"
                        alignItems={{ xs: 'flex-start', sm: 'center' }}
                        spacing={2}
                    >
                        <Box>
                            <Typography variant="body2" color="text.secondary">
                                Order Number
                            </Typography>

                            <Typography variant="h5" fontWeight={600}>
                                {order.orderNumber}
                            </Typography>

                            <Typography variant="body2" color="text.secondary" mt={1}>
                                Placed on {order.orderDate}
                            </Typography>
                        </Box>

                        <Chip
                            label={order.status}
                            color={getStatusColor(order.status)}
                            sx={{ fontWeight: 600 }}
                        />
                    </Stack>

                    <Divider sx={{ my: 2 }} />

                    <Grid2 container spacing={3}>
                        <Grid2 size={{ xs: 12, sm: 4 }}>
                            <Typography variant="body2" color="text.secondary">
                                Total Amount
                            </Typography>

                            <Typography variant="h5" fontWeight={600}>
                                ₹{order.totalAmount.toLocaleString('en-IN')}
                            </Typography>
                        </Grid2>

                        <Grid2 size={{ xs: 12, sm: 4 }}>
                            <Typography variant="body2" color="text.secondary">
                                Total Items
                            </Typography>

                            <Typography variant="h5" fontWeight={600}>
                                {totalQuantity}
                            </Typography>
                        </Grid2>

                        <Grid2 size={{ xs: 12, sm: 4 }}>
                            <Typography variant="body2" color="text.secondary">
                                Expected Delivery
                            </Typography>

                            <Typography variant="h6" fontWeight={600}>
                                {order.expectedDelivery}
                            </Typography>
                        </Grid2>
                    </Grid2>
                </CardContent>
            </Card>

            {/* Customer and Delivery Information */}
            <Grid2 container spacing={3} sx={{ mb: 3 }}>
                <Grid2 size={{ xs: 12, md: 6 }}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent>
                            <Stack direction="row" spacing={1} alignItems="center" mb={2}>
                                <Person color="primary" />
                                <Typography variant="h6" fontWeight={600}>
                                    Customer Information
                                </Typography>
                            </Stack>

                            <Typography variant="body2" color="text.secondary">
                                Customer Name
                            </Typography>

                            <Typography fontWeight={500} mb={2}>
                                {order.customerName}
                            </Typography>

                            <Typography variant="body2" color="text.secondary">
                                Email Address
                            </Typography>

                            <Typography fontWeight={500}>
                                {order.customerEmail}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid2>

                <Grid2 size={{ xs: 12, md: 6 }}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent>
                            <Stack direction="row" spacing={1} alignItems="center" mb={2}>
                                <LocationOn color="primary" />
                                <Typography variant="h6" fontWeight={600}>
                                    Delivery Information
                                </Typography>
                            </Stack>

                            <Typography variant="body2" color="text.secondary">
                                Shipping Address
                            </Typography>

                            <Typography fontWeight={500} mb={2}>
                                {order.shippingAddress}
                            </Typography>

                            <Typography variant="body2" color="text.secondary">
                                Fulfilment Warehouse
                            </Typography>

                            <Typography fontWeight={500}>
                                {order.warehouseName}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid2>
            </Grid2>

            {/* Ordered Products */}
            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <Stack direction="row" spacing={1} alignItems="center" mb={2}>
                        <ShoppingBag color="primary" />
                        <Typography variant="h6" fontWeight={600}>
                            Ordered Products
                        </Typography>
                    </Stack>

                    <Box sx={{ overflowX: 'auto' }}>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Product</TableCell>
                                    <TableCell>SKU</TableCell>
                                    <TableCell align="right">Unit Price</TableCell>
                                    <TableCell align="right">Quantity</TableCell>
                                    <TableCell align="right">Total</TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {order.items.map((item) => (
                                    <TableRow key={item.productId}>
                                        <TableCell>
                                            <Typography fontWeight={500}>
                                                {item.productName}
                                            </Typography>
                                        </TableCell>

                                        <TableCell>{item.sku}</TableCell>

                                        <TableCell align="right">
                                            ₹{item.unitPrice.toLocaleString('en-IN')}
                                        </TableCell>

                                        <TableCell align="right">
                                            {item.quantity}
                                        </TableCell>

                                        <TableCell align="right">
                                            ₹{item.total.toLocaleString('en-IN')}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </Box>

                    <Divider sx={{ my: 2 }} />

                    <Stack
                        direction="row"
                        justifyContent="flex-end"
                        spacing={4}
                        alignItems="center"
                    >
                        <Typography fontWeight={600}>
                            Grand Total
                        </Typography>

                        <Typography variant="h6" fontWeight={700}>
                            ₹{order.totalAmount.toLocaleString('en-IN')}
                        </Typography>
                    </Stack>
                </CardContent>
            </Card>

            {/* Order Notes */}
            <Card>
                <CardContent>
                    <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                        <LocalShipping color="primary" />
                        <Typography variant="h6" fontWeight={600}>
                            Order Notes
                        </Typography>
                    </Stack>

                    <Typography color="text.secondary">
                        {order.notes || 'No additional notes for this order.'}
                    </Typography>
                </CardContent>
            </Card>
        </Box>
    );
};

export default OrderDetails;
