import {
    Box,
    Chip,
    Dialog,
    DialogContent,
    DialogTitle,
    Divider,
    IconButton,
    Stack,
    Typography,
    Grid2
} from '@mui/material';

import CloseIcon from '@mui/icons-material/Close';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';

import type { Product } from '../../types/product.types';

interface ProductViewProps {
    open: boolean;
    product: Product | null;
    onClose: () => void;
}

const ProductView = ({
    open,
    product,
    onClose,
}: ProductViewProps) => {
    if (!product) return null;

    const isLowStock = product.stock <= product.minimumStock;

    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="sm"
        >
            <DialogTitle>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                        <Typography variant="h6" fontWeight={700}>
                            Product Details
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            Product ID: #{product.id}
                        </Typography>
                    </Box>

                    <IconButton onClick={onClose} size="small">
                        <CloseIcon />
                    </IconButton>
                </Stack>
            </DialogTitle>

            <Divider />

            <DialogContent>
                <Stack spacing={3}>
                    <Box display="flex" alignItems="center" gap={2}>
                        <Box
                            sx={{
                                width: 55,
                                height: 55,
                                borderRadius: 2,
                                bgcolor: 'primary.light',
                                color: 'primary.main',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <Inventory2OutlinedIcon fontSize="large" />
                        </Box>

                        <Box>
                            <Typography variant="h6" fontWeight={700}>
                                {product.name}
                            </Typography>

                            <Typography variant="body2" color="text.secondary">
                                {product.sku}
                            </Typography>
                        </Box>
                    </Box>

                    <Divider />

                    <Grid2 container spacing={2}>
                        <Grid2 size={{ xs: 6 }}>
                            <Typography variant="caption" color="text.secondary">
                                Category
                            </Typography>
                            <Typography fontWeight={600}>
                                {product.category}
                            </Typography>
                        </Grid2>

                        <Grid2 size={{ xs: 6 }}>
                            <Typography variant="caption" color="text.secondary">
                                Price
                            </Typography>
                            <Typography fontWeight={600}>
                                ₹{product.price.toLocaleString('en-IN')}
                            </Typography>
                        </Grid2>

                        <Grid2 size={{ xs: 6 }}>
                            <Typography variant="caption" color="text.secondary">
                                Available Stock
                            </Typography>
                            <Typography fontWeight={600}>
                                {product.stock}
                            </Typography>
                        </Grid2>

                        <Grid2 size={{ xs: 6 }}>
                            <Typography variant="caption" color="text.secondary">
                                Minimum Stock
                            </Typography>
                            <Typography fontWeight={600}>
                                {product.minimumStock}
                            </Typography>
                        </Grid2>

                        <Grid2 size={{ xs: 6 }}>
                            <Typography variant="caption" color="text.secondary">
                                Status
                            </Typography>
                            <Box mt={0.5}>
                                <Chip
                                    label={product.status}
                                    size="small"
                                    color={product.status === 'Active' ? 'success' : 'error'}
                                />
                            </Box>
                        </Grid2>

                        <Grid2 size={{ xs: 6 }}>
                            <Typography variant="caption" color="text.secondary">
                                Stock Condition
                            </Typography>
                            <Box mt={0.5}>
                                <Chip
                                    label={isLowStock ? 'Low Stock' : 'Available'}
                                    size="small"
                                    color={isLowStock ? 'warning' : 'success'}
                                />
                            </Box>
                        </Grid2>

                        <Grid2 size={{ xs: 12 }}>
                            <Typography variant="caption" color="text.secondary">
                                Description
                            </Typography>
                            <Typography variant="body2" mt={0.5}>
                                {product.description || 'No description available'}
                            </Typography>
                        </Grid2>

                        <Grid2 size={{ xs: 12 }}>
                            <Typography variant="caption" color="text.secondary">
                                Created Date
                            </Typography>
                            <Typography fontWeight={600}>
                                {new Date(product.createdAt).toLocaleDateString('en-IN')}
                            </Typography>
                        </Grid2>
                    </Grid2>
                </Stack>
            </DialogContent>
        </Dialog>
    );
};

export default ProductView;