export type ProductStatus = 'Active' | 'Inactive';

export type ProductCategory =
    | 'Electronics'
    | 'Clothing'
    | 'Furniture'
    | 'Accessories'
    | 'Others';

export interface Product {
    id: number;
    name: string;
    sku: string;
    category: ProductCategory;
    description: string;
    price: number;
    stock: number;
    minimumStock: number;
    status: ProductStatus;
    createdAt: string;
}

export interface ProductFormValues {
    name: string;
    sku: string;
    category: ProductCategory | '';
    description: string;
    price: number | '';
    stock: number | '';
    minimumStock: number | '';
    status: ProductStatus;
}