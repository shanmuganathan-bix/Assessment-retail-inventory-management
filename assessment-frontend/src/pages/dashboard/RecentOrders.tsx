import {
    Box,
    Card,
    CardContent,
    Chip,
    IconButton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from '@mui/material';

import { MoreVert } from '@mui/icons-material';

import { recentOrders } from '../../utils/dashboardData';

import type { RecentOrder } from '../../types/dashboard.types';

const statusColors: Record<
    RecentOrder['status'],
    'warning' | 'info' | 'primary' | 'success' | 'error'
> = {
    Pending: 'warning',
    Processing: 'info',
    Shipped: 'primary',
    Delivered: 'success',
    Cancelled: 'error',
};

const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount);
};

function RecentOrders() {
    return (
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
                            Recent Orders
                        </Typography>

                        <Typography variant="body2" color="text.secondary">
                            Latest customer orders
                        </Typography>
                    </Box>

                    <IconButton size="small">
                        <MoreVert />
                    </IconButton>
                </Box>

                <TableContainer>
                    <Table size="small">
                        <TableHead>
                            <TableRow
                                sx={{
                                    backgroundColor: '#f7f8fb',
                                }}
                            >
                                <TableCell sx={{ fontWeight: 700 }}>
                                    Order ID
                                </TableCell>

                                <TableCell sx={{ fontWeight: 700 }}>
                                    Customer
                                </TableCell>

                                <TableCell sx={{ fontWeight: 700 }}>
                                    Date
                                </TableCell>

                                <TableCell sx={{ fontWeight: 700 }}>
                                    Amount
                                </TableCell>

                                <TableCell sx={{ fontWeight: 700 }}>
                                    Status
                                </TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {recentOrders.map((order) => (
                                <TableRow
                                    key={order.id}
                                    hover
                                    sx={{
                                        '&:last-child td': {
                                            borderBottom: 0,
                                        },
                                    }}
                                >
                                    <TableCell>
                                        <Typography
                                            variant="body2"
                                            fontWeight={600}
                                            color="#263f70"
                                        >
                                            {order.id}
                                        </Typography>
                                    </TableCell>

                                    <TableCell>
                                        {order.customer}
                                    </TableCell>

                                    <TableCell>
                                        {order.date}
                                    </TableCell>

                                    <TableCell>
                                        {formatCurrency(order.amount)}
                                    </TableCell>

                                    <TableCell>
                                        <Chip
                                            label={order.status}
                                            color={statusColors[order.status]}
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
    );
}

export default RecentOrders;