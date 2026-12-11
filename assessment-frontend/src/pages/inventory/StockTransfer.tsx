import { useMemo, useState } from 'react';
import { Formik, Form } from 'formik';

import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Divider,
    MenuItem,
    Stack,
    TextField,
    Typography,
} from '@mui/material';

import SwapHorizIcon from '@mui/icons-material/SwapHoriz';

import PageHeader from '../../components/common/PageHeader';

import type { StockTransferFormValues } from '../../types/inventory.types';

import {
    initialWarehouses,
} from '../../utils/inventoryData';

import { stockTransferValidationSchema } from '../../utils/validationSchemas';

import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { transferStock } from '../../redux/slices/inventorySlice';

const StockTransfer = () => {
    const dispatch = useAppDispatch();

    const inventory = useAppSelector(
        (state) => state.inventory.inventory,
    );

    const [successMessage, setSuccessMessage] = useState('');

    const products = useMemo(() => {
        const uniqueProducts = new Map<
            number,
            { id: number; name: string; sku: string }
        >();

        inventory.forEach((item) => {
            uniqueProducts.set(item.productId, {
                id: item.productId,
                name: item.productName,
                sku: item.sku,
            });
        });

        return Array.from(uniqueProducts.values());
    }, [inventory]);

    const initialValues: StockTransferFormValues = {
        productId: '',
        fromWarehouseId: '',
        toWarehouseId: '',
        quantity: '',
        remarks: '',
    };

    const handleSubmit = (
        values: StockTransferFormValues,
        {
            resetForm,
            setFieldError,
        }: {
            resetForm: () => void;
            setFieldError: (field: string, message: string) => void;
        },
    ) => {
        const source = inventory.find(
            (item) =>
                item.productId === Number(values.productId) &&
                item.warehouseId === Number(values.fromWarehouseId),
        );

        if (!source) {
            setFieldError('fromWarehouseId', 'Source stock record not found');
            return;
        }

        if (Number(values.quantity) > source.quantity) {
            setFieldError(
                'quantity',
                `Only ${source.quantity} units are available in the source warehouse`,
            );
            return;
        }

        const today = new Date();

        const localDate = [
            today.getFullYear(),
            String(today.getMonth() + 1).padStart(2, '0'),
            String(today.getDate()).padStart(2, '0'),
        ].join('-');

        dispatch(
            transferStock({
                values,
                warehouses: initialWarehouses,
                date: localDate,
                reference: `TRF-${Date.now()}`,
            })
        );

        setSuccessMessage(
            `Successfully transferred ${values.quantity} units of ${source.productName}.`,
        );

        resetForm();
    };

    return (
        <Box>
            <PageHeader
                title="Stock Transfer"
                description="Transfer products between warehouses and maintain accurate stock levels."
            />

            <Card variant="outlined" sx={{ maxWidth: 850, mx: 'auto' }}>
                <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                    <Stack spacing={3}>
                        <Box display="flex" alignItems="center" gap={1}>
                            <SwapHorizIcon color="primary" fontSize="large" />
                            <Box>
                                <Typography variant="h6" fontWeight={700}>
                                    Transfer Inventory
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Select a product, source warehouse and destination warehouse.
                                </Typography>
                            </Box>
                        </Box>

                        <Divider />

                        {successMessage && (
                            <Alert
                                severity="success"
                                onClose={() => setSuccessMessage('')}
                            >
                                {successMessage}
                            </Alert>
                        )}

                        <Formik<StockTransferFormValues>
                            initialValues={initialValues}
                            validationSchema={stockTransferValidationSchema}
                            onSubmit={handleSubmit}
                        >
                            {({
                                values,
                                errors,
                                touched,
                                handleBlur,
                                handleChange,
                                setFieldValue,
                                resetForm,
                            }) => {
                                const selectedProduct = products.find(
                                    (item) => item.id === Number(values.productId),
                                );

                                const sourceStock = inventory.find(
                                    (item) =>
                                        item.productId === Number(values.productId) &&
                                        item.warehouseId === Number(values.fromWarehouseId),
                                );

                                const availableQuantity = sourceStock?.quantity ?? 0;

                                const sourceWarehouses = inventory.filter(
                                    (item) =>
                                        item.productId === Number(values.productId) &&
                                        item.quantity > 0 &&
                                        initialWarehouses.some(
                                            (warehouse) =>
                                                warehouse.id === item.warehouseId &&
                                                warehouse.status === 'Active',
                                        ),
                                );

                                return (
                                    <Form>
                                        <Stack spacing={2.5}>
                                            <TextField
                                                select
                                                fullWidth
                                                size="small"
                                                name="productId"
                                                label="Product"
                                                value={values.productId}
                                                onChange={(event) => {
                                                    setFieldValue(
                                                        'productId',
                                                        event.target.value
                                                            ? Number(event.target.value)
                                                            : '',
                                                    );
                                                    setFieldValue('fromWarehouseId', '');
                                                    setFieldValue('toWarehouseId', '');
                                                    setFieldValue('quantity', '');
                                                    setSuccessMessage('');
                                                }}
                                                onBlur={handleBlur}
                                                error={touched.productId && Boolean(errors.productId)}
                                                helperText={touched.productId && errors.productId}
                                            >
                                                {products.map((product) => (
                                                    <MenuItem key={product.id} value={product.id}>
                                                        {product.name} ({product.sku})
                                                    </MenuItem>
                                                ))}
                                            </TextField>

                                            <Box
                                                display="grid"
                                                gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr' }}
                                                gap={2}
                                            >
                                                <TextField
                                                    select
                                                    fullWidth
                                                    size="small"
                                                    name="fromWarehouseId"
                                                    label="Source Warehouse"
                                                    value={values.fromWarehouseId}
                                                    disabled={!values.productId}
                                                    onChange={(event) => {
                                                        setFieldValue(
                                                            'fromWarehouseId',
                                                            event.target.value
                                                                ? Number(event.target.value)
                                                                : '',
                                                        );
                                                        setFieldValue('toWarehouseId', '');
                                                        setFieldValue('quantity', '');
                                                        setSuccessMessage('');
                                                    }}
                                                    onBlur={handleBlur}
                                                    error={
                                                        touched.fromWarehouseId &&
                                                        Boolean(errors.fromWarehouseId)
                                                    }
                                                    helperText={
                                                        touched.fromWarehouseId && errors.fromWarehouseId
                                                    }
                                                >
                                                    {sourceWarehouses.map((stock) => (
                                                        <MenuItem
                                                            key={stock.warehouseId}
                                                            value={stock.warehouseId}
                                                        >
                                                            {stock.warehouseName} — {stock.quantity} units
                                                        </MenuItem>
                                                    ))}
                                                </TextField>

                                                <TextField
                                                    select
                                                    fullWidth
                                                    size="small"
                                                    name="toWarehouseId"
                                                    label="Destination Warehouse"
                                                    value={values.toWarehouseId}
                                                    disabled={!values.fromWarehouseId}
                                                    onChange={(event) => {
                                                        setFieldValue(
                                                            'toWarehouseId',
                                                            event.target.value
                                                                ? Number(event.target.value)
                                                                : '',
                                                        );
                                                        setSuccessMessage('');
                                                    }}
                                                    onBlur={handleBlur}
                                                    error={
                                                        touched.toWarehouseId &&
                                                        Boolean(errors.toWarehouseId)
                                                    }
                                                    helperText={
                                                        touched.toWarehouseId && errors.toWarehouseId
                                                    }
                                                >
                                                    {initialWarehouses
                                                        .filter(
                                                            (warehouse) =>
                                                                warehouse.id !== Number(values.fromWarehouseId) &&
                                                                warehouse.status === 'Active',
                                                        )
                                                        .map((warehouse) => (
                                                            <MenuItem
                                                                key={warehouse.id}
                                                                value={warehouse.id}
                                                            >
                                                                {warehouse.name}
                                                            </MenuItem>
                                                        ))}
                                                </TextField>
                                            </Box>

                                            {values.fromWarehouseId !== '' && (
                                                <Alert severity="info">
                                                    Available stock in {sourceStock?.warehouseName}:{' '}
                                                    <strong>{availableQuantity} units</strong>
                                                </Alert>
                                            )}

                                            <TextField
                                                fullWidth
                                                size="small"
                                                type="number"
                                                name="quantity"
                                                label="Transfer Quantity"
                                                value={values.quantity}
                                                onChange={(event) => {
                                                    handleChange(event);
                                                    setSuccessMessage('');
                                                }}
                                                onBlur={handleBlur}
                                                disabled={!values.fromWarehouseId}
                                                error={touched.quantity && Boolean(errors.quantity)}
                                                helperText={
                                                    (touched.quantity && errors.quantity) ||
                                                    (sourceStock
                                                        ? `Enter a quantity between 1 and ${availableQuantity}.`
                                                        : '')
                                                }
                                                slotProps={{
                                                    htmlInput: {
                                                        min: 1,
                                                        max: availableQuantity,
                                                        step: 1,
                                                    },
                                                }}
                                            />

                                            <TextField
                                                fullWidth
                                                size="small"
                                                multiline
                                                minRows={2}
                                                name="remarks"
                                                label="Remarks (Optional)"
                                                value={values.remarks}
                                                onChange={handleChange}
                                                onBlur={handleBlur}
                                                error={touched.remarks && Boolean(errors.remarks)}
                                                helperText={touched.remarks && errors.remarks}
                                            />

                                            {selectedProduct && sourceStock && values.toWarehouseId !== '' && (
                                                <Box
                                                    p={2}
                                                    bgcolor="action.hover"
                                                    borderRadius={2}
                                                >
                                                    <Typography variant="subtitle2" fontWeight={700} mb={1}>
                                                        Transfer Summary
                                                    </Typography>

                                                    <Typography variant="body2">
                                                        Product: {selectedProduct.name}
                                                    </Typography>

                                                    <Typography variant="body2">
                                                        From: {sourceStock.warehouseName}
                                                    </Typography>

                                                    <Typography variant="body2">
                                                        To: {
                                                            initialWarehouses.find(
                                                                (warehouse) =>
                                                                    warehouse.id === Number(values.toWarehouseId),
                                                            )?.name
                                                        }
                                                    </Typography>

                                                    <Typography variant="body2">
                                                        Source stock after transfer:{' '}
                                                        {Math.max(
                                                            0,
                                                            availableQuantity - Number(values.quantity || 0),
                                                        )}
                                                    </Typography>
                                                </Box>
                                            )}

                                            <Stack
                                                direction="row"
                                                justifyContent="flex-end"
                                                spacing={1}
                                            >
                                                <Button
                                                    variant="outlined"
                                                    color="inherit"
                                                    onClick={() => {
                                                        resetForm();
                                                        setSuccessMessage('');
                                                    }}
                                                >
                                                    Clear
                                                </Button>

                                                <Button
                                                    type="submit"
                                                    variant="contained"
                                                    startIcon={<SwapHorizIcon />}
                                                    disabled={
                                                        !values.productId ||
                                                        !values.fromWarehouseId ||
                                                        !values.toWarehouseId ||
                                                        !sourceStock ||
                                                        !Number.isInteger(Number(values.quantity)) ||
                                                        Number(values.quantity) <= 0 ||
                                                        Number(values.quantity) > availableQuantity
                                                    }
                                                >
                                                    Transfer Stock
                                                </Button>
                                            </Stack>
                                        </Stack>
                                    </Form>
                                );
                            }}
                        </Formik>
                    </Stack>
                </CardContent>
            </Card>
        </Box>
    );
};

export default StockTransfer;