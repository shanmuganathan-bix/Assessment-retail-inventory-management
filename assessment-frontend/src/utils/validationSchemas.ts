
import * as Yup from 'yup';

import {
    PRODUCT_CATEGORIES,
} from './constants';

// Product validation
export const productValidationSchema = Yup.object({
    name: Yup.string()
        .trim()
        .required('Product name is required')
        .min(3, 'Product name must contain at least 3 characters')
        .max(100, 'Product name cannot exceed 100 characters'),

    sku: Yup.string()
        .trim()
        .required('SKU is required')
        .max(50, 'SKU cannot exceed 50 characters')
        .matches(
            /^[A-Za-z0-9-]+$/,
            'SKU can contain only letters, numbers and hyphens',
        ),

    category: Yup.string()
        .oneOf(
            PRODUCT_CATEGORIES,
            'Please select a valid product category',
        )
        .required('Please select a category'),

    description: Yup.string()
        .trim()
        .required('Description is required')
        .max(500, 'Description cannot exceed 500 characters'),

    price: Yup.number()
        .transform((value, originalValue) =>
            originalValue === '' ? undefined : value,
        )
        .typeError('Price must be a valid number')
        .required('Price is required')
        .moreThan(0, 'Price must be greater than zero')
        .test(
            'finite-price',
            'Price must be a valid number',
            (value) => value === undefined || Number.isFinite(value),
        ),

    stock: Yup.number()
        .transform((value, originalValue) =>
            originalValue === '' ? undefined : value,
        )
        .typeError('Stock must be a valid number')
        .required('Stock is required')
        .integer('Stock must be a whole number')
        .min(0, 'Stock cannot be negative'),

    minimumStock: Yup.number()
        .transform((value, originalValue) =>
            originalValue === '' ? undefined : value,
        )
        .typeError('Minimum stock must be a valid number')
        .required('Minimum stock is required')
        .integer('Minimum stock must be a whole number')
        .min(0, 'Minimum stock cannot be negative'),

    status: Yup.string()
        .oneOf(
            ['Active', 'Inactive'],
            'Invalid product status',
        )
        .required('Status is required'),
});

// Stock transfer validation
export const stockTransferValidationSchema = Yup.object({
    productId: Yup.number()
        .typeError('Please select a product')
        .required('Please select a product')
        .integer('Invalid product')
        .moreThan(0, 'Invalid product'),

    fromWarehouseId: Yup.number()
        .typeError('Please select the source warehouse')
        .required('Please select the source warehouse')
        .integer('Invalid source warehouse')
        .moreThan(0, 'Invalid source warehouse'),

    toWarehouseId: Yup.number()
        .typeError('Please select the destination warehouse')
        .required('Please select the destination warehouse')
        .integer('Invalid destination warehouse')
        .moreThan(0, 'Invalid destination warehouse')
        .test(
            'different-warehouse',
            'Source and destination warehouses must be different',
            function (value) {
                return value !== this.parent.fromWarehouseId;
            },
        ),

    quantity: Yup.number()
        .transform((value, originalValue) =>
            originalValue === '' ? undefined : value,
        )
        .typeError('Quantity must be a number')
        .required('Transfer quantity is required')
        .integer('Quantity must be a whole number')
        .moreThan(0, 'Quantity must be greater than zero'),

    remarks: Yup.string()
        .trim()
        .max(250, 'Remarks cannot exceed 250 characters'),
});
