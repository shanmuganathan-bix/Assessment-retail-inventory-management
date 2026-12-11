import {
    Box,
    Card,
    CardContent,
    Typography,
} from '@mui/material';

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

import {
    warehouseStock,
    stockCategories,
} from '../../utils/dashboardData';

const COLORS = [
    '#263f70',
    '#5276ad',
    '#7895c4',
    '#a5b8d7',
    '#c6d2e5',
];

function WarehouseChart() {
    return (
        <Box
            sx={{
                display: 'grid',
                gridTemplateColumns: {
                    xs: '1fr',
                    lg: '1.5fr 1fr',
                },
                gap: 2.5,
            }}
        >
            {/* Warehouse stock bar chart */}

            <Card
                elevation={0}
                sx={{
                    border: '1px solid #e8ebf0',
                    borderRadius: 3,
                }}
            >
                <CardContent sx={{ p: 2.5 }}>
                    <Typography variant="h6" fontWeight={700}>
                        Warehouse Stock Distribution
                    </Typography>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mt: 0.5, mb: 3 }}
                    >
                        Available stock across all warehouses
                    </Typography>

                    <Box sx={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={warehouseStock}
                                margin={{
                                    top: 10,
                                    right: 10,
                                    left: -15,
                                    bottom: 5,
                                }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    vertical={false}
                                    stroke="#e8ebf0"
                                />

                                <XAxis
                                    dataKey="warehouse"
                                    tick={{ fontSize: 11 }}
                                    axisLine={false}
                                    tickLine={false}
                                />

                                <YAxis
                                    tick={{ fontSize: 11 }}
                                    axisLine={false}
                                    tickLine={false}
                                />

                                <Tooltip
                                    cursor={{ fill: '#f2f5fa' }}
                                />

                                <Bar
                                    dataKey="stock"
                                    name="Stock"
                                    fill="#263f70"
                                    radius={[6, 6, 0, 0]}
                                    barSize={38}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </Box>
                </CardContent>
            </Card>

            {/* Stock category pie chart */}

            <Card
                elevation={0}
                sx={{
                    border: '1px solid #e8ebf0',
                    borderRadius: 3,
                }}
            >
                <CardContent sx={{ p: 2.5 }}>
                    <Typography variant="h6" fontWeight={700}>
                        Stock by Category
                    </Typography>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mt: 0.5, mb: 2 }}
                    >
                        Product category distribution
                    </Typography>

                    <Box sx={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={stockCategories}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="45%"
                                    innerRadius={55}
                                    outerRadius={90}
                                    paddingAngle={3}
                                >
                                    {stockCategories.map((item, index) => (
                                        <Cell
                                            key={item.name}
                                            fill={COLORS[index % COLORS.length]}
                                        />
                                    ))}
                                </Pie>

                                <Tooltip />

                                <Legend
                                    verticalAlign="bottom"
                                    iconType="circle"
                                    iconSize={8}
                                    wrapperStyle={{ fontSize: 11 }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </Box>
                </CardContent>
            </Card>
        </Box>
    );
}

export default WarehouseChart;