import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    MenuItem,
    Stack,
    TextField,
} from '@mui/material';

import { Formik, Form } from 'formik';

import type {
    Product,
    ProductFormValues,
} from '../../types/product.types';

import {
    PRODUCT_CATEGORIES,
    PRODUCT_STATUSES,
} from '../../utils/constants';

import { productValidationSchema } from '../../utils/validationSchemas';

interface ProductFormProps {
    open: boolean;
    product: Product | null;
    onClose: () => void;
    onSubmit: (values: ProductFormValues) => void;
}

const ProductForm = ({
    open,
    product,
    onClose,
    onSubmit,
}: ProductFormProps) => {
    const initialValues: ProductFormValues = {
        name: product?.name ?? '',
        sku: product?.sku ?? '',
        category: product?.category ?? '',
        description: product?.description ?? '',
        price: product?.price ?? '',
        stock: product?.stock ?? '',
        minimumStock: product?.minimumStock ?? '',
        status: product?.status ?? 'Active',
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="sm"
        >
            <DialogTitle fontWeight={700}>
                {product ? 'Edit Product' : 'Add Product'}
            </DialogTitle>

            <Formik<ProductFormValues>
                initialValues={initialValues}
                enableReinitialize
                validationSchema={productValidationSchema}
                onSubmit={onSubmit}
            >
                {({
                    values,
                    errors,
                    touched,
                    handleChange,
                    handleBlur,
                    isSubmitting,
                    isValid,
                    dirty,
                }) => (
                    <Form>
                        <DialogContent dividers>
                            <Stack spacing={2}>
                                <TextField
                                    fullWidth
                                    size="small"
                                    name="name"
                                    label="Product Name"
                                    value={values.name}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    error={touched.name && Boolean(errors.name)}
                                    helperText={touched.name && errors.name}
                                />

                                <TextField
                                    fullWidth
                                    size="small"
                                    name="sku"
                                    label="SKU"
                                    value={values.sku}
                                    onChange={handleChange}
                                    onBlur={(event) => {
                                        handleBlur(event);
                                        // Formik's validation schema also trims the SKU.
                                    }}
                                    error={touched.sku && Boolean(errors.sku)}
                                    helperText={touched.sku && errors.sku}
                                />

                                <TextField
                                    fullWidth
                                    select
                                    size="small"
                                    name="category"
                                    label="Category"
                                    value={values.category}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    error={touched.category && Boolean(errors.category)}
                                    helperText={touched.category && errors.category}
                                >
                                    {PRODUCT_CATEGORIES.map((category) => (
                                        <MenuItem key={category} value={category}>
                                            {category}
                                        </MenuItem>
                                    ))}
                                </TextField>

                                <TextField
                                    fullWidth
                                    multiline
                                    minRows={3}
                                    size="small"
                                    name="description"
                                    label="Description"
                                    value={values.description}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    error={touched.description && Boolean(errors.description)}
                                    helperText={touched.description && errors.description}
                                />

                                <Box
                                    display="grid"
                                    gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr' }}
                                    gap={2}
                                >
                                    <TextField
                                        fullWidth
                                        size="small"
                                        type="number"
                                        name="price"
                                        label="Price (₹)"
                                        value={values.price}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        error={touched.price && Boolean(errors.price)}
                                        helperText={touched.price && errors.price}
                                        slotProps={{
                                            htmlInput: { min: 0, step: '0.01' },
                                        }}
                                    />

                                    <TextField
                                        fullWidth
                                        size="small"
                                        type="number"
                                        name="stock"
                                        label="Available Stock"
                                        value={values.stock}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        error={touched.stock && Boolean(errors.stock)}
                                        helperText={touched.stock && errors.stock}
                                        slotProps={{
                                            htmlInput: { min: 0, step: 1 },
                                        }}
                                    />

                                    <TextField
                                        fullWidth
                                        size="small"
                                        type="number"
                                        name="minimumStock"
                                        label="Minimum Stock"
                                        value={values.minimumStock}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        error={
                                            touched.minimumStock &&
                                            Boolean(errors.minimumStock)
                                        }
                                        helperText={
                                            touched.minimumStock && errors.minimumStock
                                        }
                                        slotProps={{
                                            htmlInput: { min: 0, step: 1 },
                                        }}
                                    />

                                    <TextField
                                        fullWidth
                                        select
                                        size="small"
                                        name="status"
                                        label="Status"
                                        value={values.status}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        error={touched.status && Boolean(errors.status)}
                                        helperText={touched.status && errors.status}
                                    >
                                        {PRODUCT_STATUSES.map((status) => (
                                            <MenuItem key={status} value={status}>
                                                {status}
                                            </MenuItem>
                                        ))}
                                    </TextField>
                                </Box>
                            </Stack>
                        </DialogContent>

                        <DialogActions sx={{ p: 2 }}>
                            <Button
                                color="inherit"
                                onClick={onClose}
                                disabled={isSubmitting}
                            >
                                Cancel
                            </Button>

                            <Button
                                type="submit"
                                variant="contained"
                                disabled={isSubmitting || !isValid || !dirty}
                            >
                                {product ? 'Update Product' : 'Save Product'}
                            </Button>
                        </DialogActions>
                    </Form>
                )}
            </Formik>
        </Dialog>
    );
};

export default ProductForm;