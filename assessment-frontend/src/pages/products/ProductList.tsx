import { useMemo, useState } from 'react';
import {
    Box,
    IconButton,
    MenuItem,
    Stack,
    TextField,
    Tooltip,
    Typography,
} from '@mui/material';

import AddIcon from '@mui/icons-material/Add';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

import PageHeader from '../../components/common/PageHeader';
import CustomButton from '../../components/common/CustomButton';
import SearchBar from '../../components/common/SearchBar';
import StatusChip from '../../components/common/StatusChip';
import DataTable from '../../components/common/DataTable';

import type { DataTableColumn } from '../../components/common/DataTable';
import ProductForm from './ProductForm';
import type { ProductFormValues } from '../../types/product.types';
import { initialProducts } from '../../utils/productData';
import {
    PRODUCT_CATEGORIES,
    PRODUCT_STATUSES,
} from '../../utils/constants';

import type { Product } from '../../types/product.types';

import { useAppSelector } from '../../redux/hooks';
import ProductView from './ProductView';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const ProductList = () => {
    const [formOpen, setFormOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);

    const [viewOpen, setViewOpen] = useState(false);
    const [viewingProduct, setViewingProduct] = useState<Product | null>(null);

    const [deleteOpen, setDeleteOpen] = useState(false);
    const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);

    const { user } = useAppSelector((state) => state.auth);

    const [products, setProducts] = useState<Product[]>(initialProducts);
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All');
    const [statusFilter, setStatusFilter] = useState('All');

    const isAdmin = user?.role === 'Admin';
    const inventory = useAppSelector(
        (state) => state.inventory.inventory,
    );

    const filteredProducts = useMemo(() => {
        return products.filter((product) => {
            const searchMatch =
                product.name.toLowerCase().includes(search.toLowerCase()) ||
                product.sku.toLowerCase().includes(search.toLowerCase());

            const categoryMatch =
                categoryFilter === 'All' ||
                product.category === categoryFilter;

            const statusMatch =
                statusFilter === 'All' ||
                product.status === statusFilter;

            return searchMatch && categoryMatch && statusMatch;
        });
    }, [products, search, categoryFilter, statusFilter]);

    const handleAddProduct = () => {
        setEditingProduct(null);
        setFormOpen(true);
    };

    const handleViewProduct = (product: Product) => {
        setViewingProduct(product);
        setViewOpen(true);
    };

    const handleCloseView = () => {
        setViewOpen(false);
        setViewingProduct(null);
    };
    const handleDeleteProduct = (product: Product) => {
        const hasInventory = inventory.some(
            (item) =>
                item.productId === product.id &&
                item.quantity > 0,
        );

        if (hasInventory) {
            window.alert(
                'This product cannot be deleted because stock exists in one or more warehouses.',
            );
            return;
        }

        setDeletingProduct(product);
        setDeleteOpen(true);
    };
    const handleEditProduct = (product: Product) => {
        setEditingProduct(product);
        setFormOpen(true);
    };
    const handleCloseForm = () => {
        setFormOpen(false);
        setEditingProduct(null);
    };

    const handleConfirmDelete = () => {
        if (!deletingProduct) return;

        setProducts((previousProducts) =>
            previousProducts.filter(
                (item) => item.id !== deletingProduct.id,
            ),
        );

        setDeleteOpen(false);
        setDeletingProduct(null);
    };

    const handleCancelDelete = () => {
        setDeleteOpen(false);
        setDeletingProduct(null);
    };

    const columns: DataTableColumn<Product>[] = [
        {
            id: 'name',
            label: 'Product Name',
            render: (product) => (
                <Box>
                    <Typography fontWeight={600} fontSize={13}>
                        {product.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        {product.description}
                    </Typography>
                </Box>
            ),
        },
        {
            id: 'sku',
            label: 'SKU',
        },
        {
            id: 'category',
            label: 'Category',
        },
        {
            id: 'price',
            label: 'Price',
            align: 'right',
            render: (product) => (
                <>₹{product.price.toLocaleString('en-IN')}</>
            ),
        },
        {
            id: 'stock',
            label: 'Stock',
            align: 'center',
            render: (product) => (
                <Typography
                    fontWeight={600}
                    color={
                        product.stock <= product.minimumStock
                            ? 'error.main'
                            : 'success.main'
                    }
                >
                    {product.stock}
                </Typography>
            ),
        },
        {
            id: 'status',
            label: 'Status',
            align: 'center',
            render: (product) => (
                <StatusChip status={product.status} />
            ),
        },
        {
            id: 'actions',
            label: 'Actions',
            align: 'center',
            render: (product) => (
                <Stack direction="row" justifyContent="center" spacing={0.5}>
                    <Tooltip title="View Product">
                        <IconButton
                            size="small"
                            color="info"
                            onClick={() => handleViewProduct(product)}
                        >
                            <VisibilityIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>

                    {isAdmin && (
                        <>
                            <Tooltip title="Edit Product">
                                <IconButton
                                    size="small"
                                    color="primary"
                                    onClick={() => handleEditProduct(product)}
                                >
                                    <EditIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>

                            <Tooltip title="Delete Product">
                                <IconButton
                                    size="small"
                                    color="error"
                                    onClick={() => handleDeleteProduct(product)}
                                >
                                    <DeleteIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        </>
                    )}
                </Stack>
            ),
        },
    ];

    const handleSubmitProduct = (values: ProductFormValues) => {
        const normalizedSku = values.sku.trim().toLowerCase();

        const duplicateSku = products.some(
            (item) =>
                item.sku.trim().toLowerCase() === normalizedSku &&
                item.id !== editingProduct?.id,
        );

        if (duplicateSku) {
            window.alert('A product with this SKU already exists.');
            return;
        }

        if (editingProduct) {
            // Update existing product
            setProducts((previousProducts) =>
                previousProducts.map((item) =>
                    item.id === editingProduct.id
                        ? {
                            ...item,
                            ...values,
                            category: values.category as Product['category'],
                            price: Number(values.price),
                            stock: Number(values.stock),
                            minimumStock: Number(values.minimumStock),
                        }
                        : item,
                ),
            );
        } else {
            // Add new product
            const newProduct: Product = {
                id: Math.max(0, ...products.map((item) => item.id)) + 1,
                ...values,
                category: values.category as Product['category'],
                price: Number(values.price),
                stock: Number(values.stock),
                minimumStock: Number(values.minimumStock),
                createdAt: new Date().toISOString().split('T')[0],
            };

            setProducts((previousProducts) => [
                newProduct,
                ...previousProducts,
            ]);
        }

        handleCloseForm();
    };
    return (
        <Box>
            <PageHeader
                title="Product Management"
                description="Manage your products, pricing and stock availability."
                action={
                    isAdmin ? (
                        <CustomButton
                            label="Add Product"
                            startIcon={<AddIcon />}
                            onClick={handleAddProduct}
                        />
                    ) : undefined
                }
            />

            <Box
                sx={{
                    backgroundColor: 'background.paper',
                    p: 2,
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    mb: 2,
                }}
            >
                <Stack
                    direction={{ xs: 'column', md: 'row' }}
                    spacing={2}
                    alignItems={{ md: 'center' }}
                >
                    <SearchBar
                        value={search}
                        onChange={setSearch}
                        placeholder="Search by product name or SKU"
                    />

                    <TextField
                        select
                        size="small"
                        label="Category"
                        value={categoryFilter}
                        onChange={(event) => setCategoryFilter(event.target.value)}
                        sx={{ minWidth: 170 }}
                    >
                        <MenuItem value="All">All Categories</MenuItem>

                        {PRODUCT_CATEGORIES.map((category) => (
                            <MenuItem key={category} value={category}>
                                {category}
                            </MenuItem>
                        ))}
                    </TextField>

                    <TextField
                        select
                        size="small"
                        label="Status"
                        value={statusFilter}
                        onChange={(event) => setStatusFilter(event.target.value)}
                        sx={{ minWidth: 150 }}
                    >
                        <MenuItem value="All">All Statuses</MenuItem>

                        {PRODUCT_STATUSES.map((status) => (
                            <MenuItem key={status} value={status}>
                                {status}
                            </MenuItem>
                        ))}
                    </TextField>
                </Stack>
            </Box>

            <Box mb={1}>
                <Typography variant="body2" color="text.secondary">
                    Showing {filteredProducts.length} products
                </Typography>
            </Box>

            <DataTable
                columns={columns}
                rows={filteredProducts}
                getRowId={(product) => product.id}
            />
            <ProductForm
                open={formOpen}
                product={editingProduct}
                onClose={handleCloseForm}
                onSubmit={handleSubmitProduct}
            />
            <ProductView
                open={viewOpen}
                product={viewingProduct}
                onClose={handleCloseView}
            />

            <ConfirmDialog
                open={deleteOpen}
                title="Delete Product"
                message={`Are you sure you want to delete "${deletingProduct?.name ?? ''}"? This action cannot be undone.`}
                confirmText="Delete"
                onConfirm={handleConfirmDelete}
                onCancel={handleCancelDelete}
            />
        </Box>
    );
};

export default ProductList;