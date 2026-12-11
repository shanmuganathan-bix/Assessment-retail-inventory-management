
import { useMemo } from 'react';

import {
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    Grid2,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from '@mui/material';

import {
    Download,
    Inventory2,
    WarningAmber,
    Warehouse as WarehouseIcon,
} from '@mui/icons-material';

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    PieChart,
    Pie,
    Cell,
    Legend,
} from 'recharts';

import PageHeader from '../../components/common/PageHeader';
import { useAppSelector } from '../../redux/hooks';
import { initialWarehouses } from '../../utils/inventoryData';

const CHART_COLORS = [
    '#6C4AB6',
    '#2196F3',
    '#00A884',
    '#FF9800',
    '#E05252',
    '#795548',
];

const StockReport = () => {
    const inventory = useAppSelector(
        (state) => state.inventory.inventory,
    );

    // Warehouse-wise stock
    const warehouseData = useMemo(() => {
        return initialWarehouses.map((warehouse) => {
            const totalStock = inventory
                .filter((item) => item.warehouseId === warehouse.id)
                .reduce((total, item) => total + item.quantity, 0);

            return {
                warehouse: warehouse.name.replace(' Warehouse', ''),
                totalStock,
            };
        });
    }, [inventory]);

    // Category-wise stock
    const categoryData = useMemo(() => {
        const categoryMap: Record<string, number> = {};

        inventory.forEach((item) => {
            categoryMap[item.category] =
                (categoryMap[item.category] || 0) + item.quantity;
        });

        return Object.entries(categoryMap).map(([name, value]) => ({
            name,
            value,
        }));
    }, [inventory]);

    // Low-stock products
    const lowStockItems = useMemo(() => {
        return inventory.filter(
            (item) => item.quantity <= item.minimumStock,
        );
    }, [inventory]);

    // Summary
    const totalStock = inventory.reduce(
        (total, item) => total + item.quantity,
        0,
    );

    const totalWarehouses = initialWarehouses.filter(
        (warehouse) => warehouse.status === 'Active',
    ).length;

    const exportCSV = () => {
        const headers = [
            'Product Name',
            'SKU',
            'Category',
            'Warehouse',
            'Available Stock',
            'Minimum Stock',
            'Stock Status',
            'Last Updated',
        ];

        const rows = inventory.map((item) => [
            item.productName,
            item.sku,
            item.category,
            item.warehouseName,
            item.quantity,
            item.minimumStock,
            item.quantity <= item.minimumStock
                ? 'Low Stock'
                : 'Available',
            item.lastUpdated,
        ]);

        const escapeCSV = (value: string | number) => {
            const text = String(value);
            return `"${text.replace(/"/g, '""')}"`;
        };

        const csvContent = [
            headers.map(escapeCSV).join(','),
            ...rows.map((row) => row.map(escapeCSV).join(',')),
        ].join('\n');

        const blob = new Blob(
            ['\uFEFF' + csvContent],
            { type: 'text/csv;charset=utf-8;' },
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');

        link.href = url;
        link.download = 'stock-report.csv';

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    };

    return (
        <Box>
            <PageHeader
                title="Stock Report"
                description="Analyze warehouse stock levels and product distribution."
                action={
                    <Button
                        variant="contained"
                        startIcon={<Download />}
                        onClick={exportCSV}
                    >
                        Export CSV
                    </Button>
                }
            />

            {/* Summary Cards */}
            <Grid2 container spacing={2} sx={{ mb: 3 }}>
                <Grid2 size={{ xs: 12, sm: 6, lg: 4 }}>
                    <Card>
                        <CardContent>
                            <Stack direction="row" justifyContent="space-between">
                                <Box>
                                    <Typography color="text.secondary" variant="body2">
                                        Total Stock
                                    </Typography>
                                    <Typography variant="h4" fontWeight={600}>
                                        {totalStock.toLocaleString('en-IN')}
                                    </Typography>
                                </Box>
                                <Inventory2 color="primary" sx={{ fontSize: 36 }} />
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid2>

                <Grid2 size={{ xs: 12, sm: 6, lg: 4 }}>
                    <Card>
                        <CardContent>
                            <Stack direction="row" justifyContent="space-between">
                                <Box>
                                    <Typography color="text.secondary" variant="body2">
                                        Low Stock Records
                                    </Typography>
                                    <Typography
                                        variant="h4"
                                        fontWeight={600}
                                        color="error.main"
                                    >
                                        {lowStockItems.length}
                                    </Typography>
                                </Box>
                                <WarningAmber color="error" sx={{ fontSize: 36 }} />
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid2>

                <Grid2 size={{ xs: 12, sm: 6, lg: 4 }}>
                    <Card>
                        <CardContent>
                            <Stack direction="row" justifyContent="space-between">
                                <Box>
                                    <Typography color="text.secondary" variant="body2">
                                        Active Warehouses
                                    </Typography>
                                    <Typography variant="h4" fontWeight={600}>
                                        {totalWarehouses}
                                    </Typography>
                                </Box>
                                <WarehouseIcon color="primary" sx={{ fontSize: 36 }} />
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid2>
            </Grid2>

            {/* Charts */}
            <Grid2 container spacing={3} sx={{ mb: 3 }}>
                <Grid2 size={{ xs: 12, lg: 7 }}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent>
                            <Typography variant="h6" fontWeight={600} mb={3}>
                                Warehouse-wise Stock
                            </Typography>

                            <Box sx={{ width: '100%', height: 320 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart
                                        data={warehouseData}
                                        margin={{
                                            top: 10,
                                            right: 20,
                                            left: 0,
                                            bottom: 10,
                                        }}
                                    >
                                        <CartesianGrid strokeDasharray="3 3" />

                                        <XAxis
                                            dataKey="warehouse"
                                            tick={{ fontSize: 12 }}
                                        />

                                        <YAxis />

                                        <Tooltip />

                                        <Bar
                                            dataKey="totalStock"
                                            name="Total Stock"
                                            fill="#6C4AB6"
                                            radius={[5, 5, 0, 0]}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid2>

                <Grid2 size={{ xs: 12, lg: 5 }}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent>
                            <Typography variant="h6" fontWeight={600} mb={3}>
                                Category-wise Stock
                            </Typography>

                            <Box sx={{ width: '100%', height: 320 }}>
                                {categoryData.length > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={categoryData}
                                                dataKey="value"
                                                nameKey="name"
                                                cx="50%"
                                                cy="45%"
                                                outerRadius={100}
                                                label
                                            >
                                                {categoryData.map((entry, index) => (
                                                    <Cell
                                                        key={entry.name}
                                                        fill={
                                                            CHART_COLORS[index % CHART_COLORS.length]
                                                        }
                                                    />
                                                ))}
                                            </Pie>

                                            <Tooltip />
                                            <Legend />
                                        </PieChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <Typography color="text.secondary">
                                        No stock data available.
                                    </Typography>
                                )}
                            </Box>
                        </CardContent>
                    </Card>
                </Grid2>
            </Grid2>

            {/* Low Stock Products */}
            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={2}
                    >
                        <Typography variant="h6" fontWeight={600}>
                            Low Stock Products
                        </Typography>

                        <Chip
                            label={`${lowStockItems.length} Records`}
                            color="error"
                            size="small"
                        />
                    </Stack>

                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Product</TableCell>
                                    <TableCell>SKU</TableCell>
                                    <TableCell>Warehouse</TableCell>
                                    <TableCell align="right">Available Stock</TableCell>
                                    <TableCell align="right">Minimum Stock</TableCell>
                                    <TableCell>Status</TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {lowStockItems.length > 0 ? (
                                    lowStockItems.map((item) => (
                                        <TableRow key={item.id} hover>
                                            <TableCell>{item.productName}</TableCell>
                                            <TableCell>{item.sku}</TableCell>
                                            <TableCell>{item.warehouseName}</TableCell>
                                            <TableCell align="right">
                                                <Typography color="error.main" fontWeight={600}>
                                                    {item.quantity}
                                                </Typography>
                                            </TableCell>
                                            <TableCell align="right">
                                                {item.minimumStock}
                                            </TableCell>
                                            <TableCell>
                                                <Chip
                                                    label="Low Stock"
                                                    color="error"
                                                    size="small"
                                                />
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={6} align="center">
                                            <Typography color="text.secondary" py={2}>
                                                No low-stock products found.
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </CardContent>
            </Card>

            {/* Complete Inventory */}
            <Card>
                <CardContent>
                    <Typography variant="h6" fontWeight={600} mb={2}>
                        Warehouse Inventory Details
                    </Typography>

                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Product</TableCell>
                                    <TableCell>SKU</TableCell>
                                    <TableCell>Category</TableCell>
                                    <TableCell>Warehouse</TableCell>
                                    <TableCell align="right">Available Stock</TableCell>
                                    <TableCell align="right">Minimum Stock</TableCell>
                                    <TableCell>Last Updated</TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {inventory.map((item) => (
                                    <TableRow key={item.id} hover>
                                        <TableCell>{item.productName}</TableCell>
                                        <TableCell>{item.sku}</TableCell>
                                        <TableCell>{item.category}</TableCell>
                                        <TableCell>{item.warehouseName}</TableCell>
                                        <TableCell align="right">
                                            {item.quantity}
                                        </TableCell>
                                        <TableCell align="right">
                                            {item.minimumStock}
                                        </TableCell>
                                        <TableCell>{item.lastUpdated}</TableCell>
                                    </TableRow>
                                ))}

                                {inventory.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={7} align="center">
                                            No inventory records found.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </CardContent>
            </Card>
        </Box>
    );
};

export default StockReport;
