import { create } from 'zustand';
import type { Product, Category, SearchParams } from '../types/product';
import { productApi } from '../services/api';

interface ProductState {
  featuredProducts: Product[];
  products: Product[];
  categories: Category[];
  currentProduct: Product | null;
  isLoading: boolean;
  isLoadingFeatured: boolean;
  isLoadingCategories: boolean;
  error: string | null;
  searchParams: SearchParams;
  totalProducts: number;
  currentPage: number;

  fetchFeatured: (limit?: number) => Promise<void>;
  fetchProducts: (params?: SearchParams) => Promise<void>;
  fetchProduct: (id: number) => Promise<void>;
  fetchCategories: () => Promise<void>;
  fetchByCategory: (category: string, params?: SearchParams) => Promise<void>;
  searchProducts: (query: string, params?: Omit<SearchParams, 'q'>) => Promise<void>;
  clearError: () => void;
  setSearchParams: (params: SearchParams) => void;
  setCurrentProduct: (product: Product | null) => void;
}

export const useProductStore = create<ProductState>((set) => ({
  featuredProducts: [],
  products: [],
  categories: [],
  currentProduct: null,
  isLoading: false,
  isLoadingFeatured: false,
  isLoadingCategories: false,
  error: null,
  searchParams: {},
  totalProducts: 0,
  currentPage: 1,

  fetchFeatured: async (limit = 5) => {
    set({ isLoadingFeatured: true, error: null });
    try {
      const response = await productApi.getFeatured(limit);
      set({ featuredProducts: response.data, isLoadingFeatured: false });
    } catch (error) {
      set({ error: 'Failed to fetch featured products', isLoadingFeatured: false });
      throw error;
    }
  },

  fetchProducts: async (params) => {
    set({ isLoading: true, error: null });
    try {
      const response = await productApi.getAll(params);
      set({
        products: response.data.data,
        totalProducts: response.data.total,
        currentPage: response.data.page,
        isLoading: false,
      });
    } catch (error) {
      set({ error: 'Failed to fetch products', isLoading: false });
      throw error;
    }
  },

  fetchProduct: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      const response = await productApi.getById(id);
      set({ currentProduct: response.data, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to fetch product', isLoading: false });
      throw error;
    }
  },

  fetchCategories: async () => {
    set({ isLoadingCategories: true, error: null });
    try {
      const response = await productApi.getCategories();
      set({ categories: response.data, isLoadingCategories: false });
    } catch (error) {
      set({ error: 'Failed to fetch categories', isLoadingCategories: false });
      throw error;
    }
  },

  fetchByCategory: async (category: string, params) => {
    set({ isLoading: true, error: null });
    try {
      const response = await productApi.getByCategory(category, params);
      set({
        products: response.data.data,
        totalProducts: response.data.total,
        currentPage: response.data.page,
        isLoading: false,
      });
    } catch (error) {
      set({ error: 'Failed to fetch category products', isLoading: false });
      throw error;
    }
  },

  searchProducts: async (query: string, params) => {
    set({ isLoading: true, error: null });
    try {
      const response = await productApi.search(query, params);
      set({
        products: response.data.data,
        totalProducts: response.data.total,
        currentPage: response.data.page,
        isLoading: false,
      });
    } catch (error) {
      set({ error: 'Failed to search products', isLoading: false });
      throw error;
    }
  },

  clearError: () => set({ error: null }),

  setSearchParams: (params) => set({ searchParams: params }),

  setCurrentProduct: (product) => set({ currentProduct: product }),
}));