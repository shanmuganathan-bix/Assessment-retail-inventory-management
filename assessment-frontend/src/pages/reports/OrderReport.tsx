
import { useMemo } from 'react';

import {
    Box,
    Button,
    Card,
    CardContent,
    Stack,
    Typography,
} from '@mui/material';

import { Download } from '@mui/icons-material';

import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

import PageHeader from '../../components/common/PageHeader';
import { useAppSelector } from '../../redux/hooks';

import type { OrderStatus } from '../../types/order.types';
import { ORDER_STATUSES } from '../../utils/orderData';

const STATUS_COLORS: Record<OrderStatus, string> = {
    Pending: '#edb441',
    Processing: '#3498db',
    Shipped: '#8e6ccf',
    Delivered: '#2e9d65',
    Cancelled: '#e05252',
};

const formatCurrency = (amount: number) =>
    `₹${amount.toLocaleString('en-IN')}`;

const OrderReport = () => {
    const orders = useAppSelector(
        (state) => state.orders.orders,
    );

    // Exclude cancelled orders from revenue calculations.
    const activeOrders = useMemo(
        () => orders.filter((order) => order.status !== 'Cancelled'),
        [orders],
    );

    // Order status distribution.
    const statusData = useMemo(
        () =>
            ORDER_STATUSES.map((status) => ({
                name: status,
                value: orders.filter(
                    (order) => order.status === status,
                ).length,
            })),
        [orders],
    );

    // Sales summary.
    const totalOrderValue = activeOrders.reduce(
        (total, order) => total + order.totalAmount,
        0,
    );

    const deliveredRevenue = orders
        .filter((order) => order.status === 'Delivered')
        .reduce((total, order) => total + order.totalAmount, 0);

    const averageOrderValue =
        activeOrders.length > 0
            ? totalOrderValue / activeOrders.length
            : 0;

    const summaryCards = [
        {
            title: 'Total Orders',
            value: orders.length.toString(),
            description: 'All orders received',
        },
        {
            title: 'Active Order Value',
            value: formatCurrency(totalOrderValue),
            description: 'Excluding cancelled orders',
        },
        {
            title: 'Delivered Revenue',
            value: formatCurrency(deliveredRevenue),
            description: 'Revenue from delivered orders',
        },
        {
            title: 'Average Order Value',
            value: formatCurrency(averageOrderValue),
            description: 'Average of non-cancelled orders',
        },
    ];

    // Warehouse-wise order analysis.
    const warehouseData = useMemo(() => {
        const warehouseMap = new Map<
            string,
            { warehouse: string; orders: number; sales: number }
        >();

        activeOrders.forEach((order) => {
            const existing = warehouseMap.get(order.warehouseName);

            if (existing) {
                existing.orders += 1;
                existing.sales += order.totalAmount;
            } else {
                warehouseMap.set(order.warehouseName, {
                    warehouse: order.warehouseName.replace(
                        ' Warehouse',
                        '',
                    ),
                    orders: 1,
                    sales: order.totalAmount,
                });
            }
        });

        return Array.from(warehouseMap.values());
    }, [activeOrders]);

    // Daily order value trend.
    const dailySalesData = useMemo(() => {
        const salesMap = new Map<
            string,
            { date: string; sales: number; orders: number }
        >();

        activeOrders.forEach((order) => {
            const existing = salesMap.get(order.orderDate);

            if (existing) {
                existing.sales += order.totalAmount;
                existing.orders += 1;
            } else {
                salesMap.set(order.orderDate, {
                    date: order.orderDate,
                    sales: order.totalAmount,
                    orders: 1,
                });
            }
        });

        return Array.from(salesMap.values()).sort(
            (a, b) => a.date.localeCompare(b.date),
        );
    }, [activeOrders]);

    // CSV export.
    const handleExportCSV = () => {
        const headers = [
            'Order Number',
            'Customer Name',
            'Customer Email',
            'Order Date',
            'Expected Delivery',
            'Warehouse',
            'Items',
            'Total Quantity',
            'Total Amount',
            'Status',
        ];

        const rows = orders.map((order) => {
            const totalQuantity = order.items.reduce(
                (total, item) => total + item.quantity,
                0,
            );

            const itemNames = order.items
                .map((item) => item.productName)
                .join(', ');

            return [
                order.orderNumber,
                order.customerName,
                order.customerEmail,
                order.orderDate,
                order.expectedDelivery,
                order.warehouseName,
                itemNames,
                totalQuantity,
                order.totalAmount,
                order.status,
            ];
        });

        const escapeCSV = (value: string | number) =>
            `"${String(value).replace(/"/g, '""')}"`;

        const csvContent = [
            headers.map(escapeCSV).join(','),
            ...rows.map((row) =>
                row.map(escapeCSV).join(','),
            ),
        ].join('\n');

        const blob = new Blob(
            ['\uFEFF' + csvContent],
            { type: 'text/csv;charset=utf-8;' },
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');

        link.href = url;
        link.download = 'order-report.csv';
        link.click();

        URL.revokeObjectURL(url);
    };

    return (
        <Box>
            <PageHeader
                title="Order Report"
                description="Analyze order performance, sales and warehouse distribution."
                action={
                    <Button
                        variant="contained"
                        startIcon={<Download />}
                        onClick={handleExportCSV}
                    >
                        Export CSV
                    </Button>
                }
            />

            {/* Sales Summary */}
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
                {summaryCards.map((item) => (
                    <Card key={item.title}>
                        <CardContent>
                            <Typography
                                variant="body2"
                                color="text.secondary"
                            >
                                {item.title}
                            </Typography>

                            <Typography
                                variant="h5"
                                fontWeight={600}
                                sx={{ my: 1 }}
                            >
                                {item.value}
                            </Typography>

                            <Typography
                                variant="caption"
                                color="text.secondary"
                            >
                                {item.description}
                            </Typography>
                        </CardContent>
                    </Card>
                ))}
            </Box>

            {/* Charts - Status and Warehouse */}
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                        xs: '1fr',
                        lg: 'repeat(2, 1fr)',
                    },
                    gap: 3,
                    mb: 3,
                }}
            >
                {/* Order Status Chart */}
                <Card>
                    <CardContent>
                        <Typography variant="h6" fontWeight={600} mb={2}>
                            Order Status Distribution
                        </Typography>

                        <Box sx={{ width: '100%', height: 320 }}>
                            {orders.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={statusData}
                                            dataKey="value"
                                            nameKey="name"
                                            cx="50%"
                                            cy="45%"
                                            outerRadius={105}
                                            label
                                        >
                                            {statusData.map((entry) => (
                                                <Cell
                                                    key={entry.name}
                                                    fill={
                                                        STATUS_COLORS[
                                                        entry.name as OrderStatus
                                                        ]
                                                    }
                                                />
                                            ))}
                                        </Pie>

                                        <Tooltip />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <Stack
                                    height="100%"
                                    justifyContent="center"
                                    alignItems="center"
                                >
                                    <Typography color="text.secondary">
                                        No order data available.
                                    </Typography>
                                </Stack>
                            )}
                        </Box>
                    </CardContent>
                </Card>

                {/* Warehouse Order Chart */}
                <Card>
                    <CardContent>
                        <Typography variant="h6" fontWeight={600} mb={2}>
                            Warehouse-wise Orders
                        </Typography>

                        <Box sx={{ width: '100%', height: 320 }}>
                            {warehouseData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart
                                        data={warehouseData}
                                        margin={{
                                            top: 10,
                                            right: 15,
                                            left: 10,
                                            bottom: 10,
                                        }}
                                    >
                                        <CartesianGrid strokeDasharray="3 3" />

                                        <XAxis dataKey="warehouse" />

                                        <YAxis allowDecimals={false} />

                                        <Tooltip />

                                        <Legend />

                                        <Bar
                                            dataKey="orders"
                                            name="Orders"
                                            fill="#6c63b5"
                                            radius={[5, 5, 0, 0]}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <Stack
                                    height="100%"
                                    justifyContent="center"
                                    alignItems="center"
                                >
                                    <Typography color="text.secondary">
                                        No warehouse data available.
                                    </Typography>
                                </Stack>
                            )}
                        </Box>
                    </CardContent>
                </Card>
            </Box>

            {/* Daily Sales Chart */}
            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <Typography variant="h6" fontWeight={600} mb={2}>
                        Daily Sales Trend
                    </Typography>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                        mb={2}
                    >
                        Order value by date, excluding cancelled orders.
                    </Typography>

                    <Box sx={{ width: '100%', height: 350 }}>
                        {dailySalesData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={dailySalesData}
                                    margin={{
                                        top: 10,
                                        right: 20,
                                        left: 20,
                                        bottom: 10,
                                    }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" />

                                    <XAxis dataKey="date" />

                                    <YAxis />

                                    <Tooltip
                                        formatter={(value) =>
                                            formatCurrency(Number(value))
                                        }
                                    />

                                    <Legend />

                                    <Bar
                                        dataKey="sales"
                                        name="Order Value"
                                        fill="#3498db"
                                        radius={[5, 5, 0, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <Stack
                                height="100%"
                                justifyContent="center"
                                alignItems="center"
                            >
                                <Typography color="text.secondary">
                                    No sales data available.
                                </Typography>
                            </Stack>
                        )}
                    </Box>
                </CardContent>
            </Card>

            {/* Warehouse Sales Summary */}
            <Card>
                <CardContent>
                    <Typography variant="h6" fontWeight={600} mb={2}>
                        Warehouse Sales Summary
                    </Typography>

                    <Box sx={{ overflowX: 'auto' }}>
                        <Box
                            component="table"
                            sx={{
                                width: '100%',
                                borderCollapse: 'collapse',
                                '& th, & td': {
                                    textAlign: 'left',
                                    padding: '12px 16px',
                                    borderBottom: '1px solid',
                                    borderColor: 'divider',
                                },
                                '& th': {
                                    color: 'text.secondary',
                                    fontWeight: 600,
                                    fontSize: 13,
                                },
                            }}
                        >
                            <thead>
                                <tr>
                                    <th>Warehouse</th>
                                    <th>Number of Orders</th>
                                    <th>Total Sales</th>
                                    <th>Average Order Value</th>
                                </tr>
                            </thead>

                            <tbody>
                                {warehouseData.map((item) => (
                                    <tr key={item.warehouse}>
                                        <td>{item.warehouse}</td>
                                        <td>{item.orders}</td>
                                        <td>{formatCurrency(item.sales)}</td>
                                        <td>
                                            {formatCurrency(
                                                item.sales / item.orders,
                                            )}
                                        </td>
                                    </tr>
                                ))}

                                {warehouseData.length === 0 && (
                                    <tr>
                                        <td colSpan={4}>
                                            <Typography
                                                color="text.secondary"
                                                textAlign="center"
                                            >
                                                No warehouse data available.
                                            </Typography>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </Box>
                    </Box>
                </CardContent>
            </Card>
        </Box>
    );
};

export default OrderReport;
