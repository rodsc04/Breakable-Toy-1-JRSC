import axios from 'axios';
import { Product } from '../types/Product';

const API_URL = '/products';

export interface PaginatedProductResponse {
    products: Product[];
    total: number;
    page: number;
    pageSize: number;
}

export const fetchProducts = async (params: {
    page: number;
    size: number;
    name?: string;
    category?: string;
    availability?: string;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
}): Promise<PaginatedProductResponse> => {
    const res = await axios.get(API_URL, { params });
    // If backend returns just an array, wrap it
    if (Array.isArray(res.data)) {
        return {
            products: res.data,
            total: res.data.length,
            page: params.page,
            pageSize: params.size
        };
    }
    return res.data;
};

export const createProduct = async (product: Omit<Product, 'id'>) => {
    const res = await axios.post<Product>(API_URL, product);
    return res.data;
}

export const  updateProduct = async (id: number, product: Partial<Product>)=> {
    const res = await axios.put<Product>(`${API_URL}/${id}`, product);
    return res.data
}

export const deleteProduct = async (id: number) => {
    await axios.delete(`${API_URL}/${id}`);
}

export const markOutOfStock = async (id: number) => {
    const res = await axios.post<Product>(`${API_URL}/${id}/outofstock`);
    return res.data
}

export const markInStock = async (id: number)=> {
    const res = await axios.put<Product>(`${API_URL}/${id}/instock`);
    return res.data
}