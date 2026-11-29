import { act } from 'react';
import { vi, describe, it, expect, beforeEach, beforeAll } from 'vitest';

const { mockProducts, mockCategories, mockFeatured } = vi.hoisted(() => {
  const mockProducts = [
    { id: 1, title: 'Product 1', price: 10, description: '', category: 'electronics', image: '', rating: { rate: 4, count: 1 } },
    { id: 2, title: 'Product 2', price: 20, description: '', category: 'jewelery', image: '', rating: { rate: 3, count: 2 } }
  ];

  const mockCategories = [
    { name: 'Electronics', slug: 'electronics' },
    { name: 'Jewelery', slug: 'jewelery' }
  ];

  const mockFeatured = mockProducts.slice(0, 1);

  return { mockProducts, mockCategories, mockFeatured };
});

// Mock the API module before importing the store
vi.mock('../services/api', () => ({
  productApi: {
    getFeatured: vi.fn().mockResolvedValue({ data: mockFeatured }),
    getAll: vi.fn().mockResolvedValue({ data: { data: mockProducts, total: 2, page: 1, limit: 20 } }),
    getById: vi.fn().mockResolvedValue({ data: mockProducts[0] }),
    getCategories: vi.fn().mockResolvedValue({ data: mockCategories }),
    getByCategory: vi.fn().mockResolvedValue({ data: { data: [mockProducts[0]], total: 1, page: 1, limit: 20 } }),
    search: vi.fn().mockResolvedValue({ data: { data: [mockProducts[0]], total: 1, page: 1, limit: 20 } })
  }
}));

// Import the store AFTER the mock is set up
let useProductStore: any;
let productApi: any;

beforeAll(async () => {
  const storeModule = await import('./product.store');
  const apiModule = await import('../services/api');
  useProductStore = storeModule.useProductStore;
  productApi = apiModule.productApi;
});

describe('useProductStore', () => {
  beforeEach(() => {
    // Reset store state using public methods (doesn't replace methods)
    act(() => {
      useProductStore.getState().clearError();
      useProductStore.getState().setSearchParams({});
      useProductStore.getState().setCurrentProduct(null);
    });
    // Reset data properties without replacing methods (no replace: true)
    useProductStore.setState({
      featuredProducts: [],
      products: [],
      categories: [],
      isLoading: false,
      isLoadingFeatured: false,
      isLoadingCategories: false,
      totalProducts: 0,
      currentPage: 1,
      error: null
    });
    vi.clearAllMocks();
  });

  describe('fetchFeatured', () => {
    it('should set featured products and loading state', async () => {
      await act(async () => {
        await useProductStore.getState().fetchFeatured(5);
      });

      const state = useProductStore.getState();
      expect(state.featuredProducts).toEqual(mockFeatured);
      expect(state.isLoadingFeatured).toBe(false);
      expect(state.error).toBeNull();
    });

    it('should set error on failure', async () => {
      vi.mocked(productApi.getFeatured).mockRejectedValueOnce(new Error('API Error'));

      await act(async () => {
        try {
          await useProductStore.getState().fetchFeatured(5);
        } catch (e) {}
      });

      const state = useProductStore.getState();
      expect(state.error).toBe('Failed to fetch featured products');
      expect(state.isLoadingFeatured).toBe(false);
    });
  });

  describe('fetchProducts', () => {
    it('should set products with pagination data', async () => {
      await act(async () => {
        await useProductStore.getState().fetchProducts({ page: 1 });
      });

      const state = useProductStore.getState();
      expect(state.products).toEqual(mockProducts);
      expect(state.totalProducts).toBe(2);
      expect(state.currentPage).toBe(1);
      expect(state.isLoading).toBe(false);
    });
  });

  describe('fetchProduct', () => {
    it('should set current product', async () => {
      await act(async () => {
        await useProductStore.getState().fetchProduct(1);
      });

      const state = useProductStore.getState();
      expect(state.currentProduct).toEqual(mockProducts[0]);
      expect(state.isLoading).toBe(false);
    });
  });

  describe('fetchCategories', () => {
    it('should set categories', async () => {
      await act(async () => {
        await useProductStore.getState().fetchCategories();
      });

      const state = useProductStore.getState();
      expect(state.categories).toEqual(mockCategories);
      expect(state.isLoadingCategories).toBe(false);
    });
  });

  describe('fetchByCategory', () => {
    it('should set products for category', async () => {
      await act(async () => {
        await useProductStore.getState().fetchByCategory('electronics', { page: 1 });
      });

      const state = useProductStore.getState();
      expect(state.products).toEqual([mockProducts[0]]);
      expect(state.totalProducts).toBe(1);
    });
  });

  describe('searchProducts', () => {
    it('should set search results', async () => {
      await act(async () => {
        await useProductStore.getState().searchProducts('test', { page: 1 });
      });

      const state = useProductStore.getState();
      expect(state.products).toEqual([mockProducts[0]]);
      expect(state.totalProducts).toBe(1);
    });
  });

  describe('clearError', () => {
    it('should clear error state', () => {
      // Set error first
      useProductStore.setState({ error: 'Some error' });
      useProductStore.getState().clearError();
      expect(useProductStore.getState().error).toBeNull();
    });
  });

  describe('setSearchParams', () => {
    it('should update search params', () => {
      useProductStore.getState().setSearchParams({ q: 'test', category: 'electronics' });
      expect(useProductStore.getState().searchParams).toEqual({ q: 'test', category: 'electronics' });
    });
  });

  describe('setCurrentProduct', () => {
    it('should set current product', () => {
      useProductStore.getState().setCurrentProduct(mockProducts[0]);
      expect(useProductStore.getState().currentProduct).toEqual(mockProducts[0]);
    });
  });
});