import axios from 'axios';
import type { Product, Category, SearchParams, EnquiryForm, EnquiryResponse, PaginatedResponse } from '../types/product';

const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const productApi = {
  getFeatured: (limit = 5) =>
    api.get<Product[]>(`/products/featured`, { params: { limit } }),

  getAll: (params?: SearchParams) =>
    api.get<PaginatedResponse<Product>>(`/products`, { params }),

  getById: (id: number) =>
    api.get<Product>(`/products/${id}`),

  getCategories: () =>
    api.get<Category[]>(`/products/categories`),

  getByCategory: (category: string, params?: SearchParams) =>
    api.get<PaginatedResponse<Product>>(`/products/category/${encodeURIComponent(category)}`, { params }),

  search: (query: string, params?: Omit<SearchParams, 'q'>) =>
    api.get<PaginatedResponse<Product>>(`/products/search`, { params: { q: query, ...params } }),
};

export const enquiryApi = {
  submit: (data: EnquiryForm) =>
    api.post<EnquiryResponse>(`/products/enquiries`, data),
};

export default api;