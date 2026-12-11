import {
    Box,
    Typography,
    Card,
    CardContent,
    Chip,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
} from '@mui/material';

import {
    Inventory2Outlined,
    WarehouseOutlined,
    ShoppingCartOutlined,
    WarningAmberOutlined,
} from '@mui/icons-material';

import { useAppSelector } from '../../redux/hooks';

import SummaryCard from './SummaryCard';
import WarehouseChart from './WarehouseChart';
import RecentOrders from './RecentOrders';

import {
    dashboardSummary,
    lowStockProducts,
} from '../../utils/dashboardData';

function Dashboard() {
    const user = useAppSelector((state) => state.auth.user);

    return (
        <Box>
            {/* Dashboard heading */}

            <Box
                sx={{
                    mb: 3,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    flexDirection: { xs: 'column', sm: 'row' },
                    gap: 1,
                }}
            >
                <Box>
                    <Typography
                        variant="h5"
                        fontWeight={700}
                        color="#182b52"
                    >
                        Welcome, {user?.name || 'User'}!
                    </Typography>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mt: 0.5 }}
                    >
                        Here's an overview of your retail operations.
                    </Typography>
                </Box>

                <Chip
                    label={user?.role || 'User'}
                    color="primary"
                    variant="outlined"
                />
            </Box>

            {/* Summary cards */}

            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                        xs: '1fr',
                        sm: 'repeat(2, 1fr)',
                        lg: 'repeat(4, 1fr)',
                    },
                    gap: 2.5,
                    mb: 3,
                }}
            >
                <SummaryCard
                    title="Total Products"
                    value={dashboardSummary.totalProducts.toLocaleString('en-IN')}
                    subtitle="Products registered"
                    icon={<Inventory2Outlined />}
                    iconColor="#263f70"
                    iconBackground="#e9eef8"
                />

                <SummaryCard
                    title="Total Stock"
                    value={dashboardSummary.totalStock.toLocaleString('en-IN')}
                    subtitle="Units available"
                    icon={<WarehouseOutlined />}
                    iconColor="#16865b"
                    iconBackground="#e6f5ed"
                />

                <SummaryCard
                    title="Pending Orders"
                    value={dashboardSummary.pendingOrders}
                    subtitle="Orders awaiting processing"
                    icon={<ShoppingCartOutlined />}
                    iconColor="#d58a19"
                    iconBackground="#fff3df"
                />

                <SummaryCard
                    title="Low Stock Products"
                    value={dashboardSummary.lowStockProducts}
                    subtitle="Products need replenishment"
                    icon={<WarningAmberOutlined />}
                    iconColor="#d64b4b"
                    iconBackground="#fdeaea"
                />
            </Box>

            {/* Charts */}

            <Box sx={{ mb: 3 }}>
                <WarehouseChart />
            </Box>

            {/* Recent orders */}

            <Box sx={{ mb: 3 }}>
                <RecentOrders />
            </Box>

            {/* Low stock products */}

            <Card
                elevation={0}
                sx={{
                    border: '1px solid #e8ebf0',
                    borderRadius: 3,
                }}
            >
                <CardContent sx={{ p: 2.5 }}>
                    <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={2}
                    >
                        <Box>
                            <Typography variant="h6" fontWeight={700}>
                                Low Stock Products
                            </Typography>

                            <Typography
                                variant="body2"
                                color="text.secondary"
                            >
                                Products below minimum stock level
                            </Typography>
                        </Box>

                        <Chip
                            label={`${lowStockProducts.length} Alerts`}
                            color="error"
                            size="small"
                        />
                    </Box>

                    <TableContainer>
                        <Table size="small">
                            <TableHead>
                                <TableRow sx={{ backgroundColor: '#f7f8fb' }}>
                                    <TableCell sx={{ fontWeight: 700 }}>
                                        Product
                                    </TableCell>

                                    <TableCell sx={{ fontWeight: 700 }}>
                                        SKU
                                    </TableCell>

                                    <TableCell sx={{ fontWeight: 700 }}>
                                        Warehouse
                                    </TableCell>

                                    <TableCell align="center" sx={{ fontWeight: 700 }}>
                                        Current Stock
                                    </TableCell>

                                    <TableCell align="center" sx={{ fontWeight: 700 }}>
                                        Minimum Stock
                                    </TableCell>

                                    <TableCell align="center" sx={{ fontWeight: 700 }}>
                                        Status
                                    </TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {lowStockProducts.map((product) => (
                                    <TableRow key={product.id} hover>
                                        <TableCell>
                                            <Typography variant="body2" fontWeight={600}>
                                                {product.name}
                                            </Typography>
                                        </TableCell>

                                        <TableCell>{product.sku}</TableCell>

                                        <TableCell>{product.warehouse}</TableCell>

                                        <TableCell align="center">
                                            <Typography
                                                color="error.main"
                                                fontWeight={700}
                                            >
                                                {product.currentStock}
                                            </Typography>
                                        </TableCell>

                                        <TableCell align="center">
                                            {product.minimumStock}
                                        </TableCell>

                                        <TableCell align="center">
                                            <Chip
                                                label="Low Stock"
                                                color="error"
                                                size="small"
                                                variant="outlined"
                                            />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </CardContent>
            </Card>
        </Box>
    );
}

export default Dashboard;