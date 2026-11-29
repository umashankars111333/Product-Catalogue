import { FakeStoreService } from './fakestore.service';

jest.mock('axios', () => {
  const mockGet = jest.fn();
  return {
    create: () => ({
      get: mockGet,
      interceptors: {
        request: { use: jest.fn() },
        response: { use: jest.fn() }
      }
    }),
    __mockGet: mockGet
  };
});

import axios from 'axios';
const mockGet = (axios.create() as any).get;

describe('FakeStoreService', () => {
  let service: FakeStoreService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new FakeStoreService();
  });

  const mockProducts = [
    {
      id: 1,
      title: 'Test Product 1',
      price: 10.99,
      description: 'Description 1',
      category: 'electronics',
      image: 'http://example.com/1.jpg',
      rating: { rate: 4.5, count: 100 }
    },
    {
      id: 2,
      title: 'Test Product 2',
      price: 20.99,
      description: 'Description 2',
      category: 'jewelery',
      image: 'http://example.com/2.jpg',
      rating: { rate: 3.8, count: 50 }
    }
  ];

  describe('getAllProducts', () => {
    it('should return products from API', async () => {
      mockGet.mockResolvedValue({ data: mockProducts });

      const result = await service.getAllProducts();

      expect(result).toEqual(mockProducts);
      expect(mockGet).toHaveBeenCalledWith('/products');
    });

    it('should throw error on API failure', async () => {
      mockGet.mockRejectedValue(new Error('Network error'));

      await expect(service.getAllProducts()).rejects.toThrow('Failed to fetch products from external API');
    });
  });

  describe('getProductById', () => {
    it('should return single product', async () => {
      mockGet.mockResolvedValue({ data: mockProducts[0] });

      const result = await service.getProductById(1);

      expect(result).toEqual(mockProducts[0]);
      expect(mockGet).toHaveBeenCalledWith('/products/1');
    });
  });

  describe('getCategories', () => {
    it('should return category list', async () => {
      mockGet.mockResolvedValue({ data: ['electronics', 'jewelery'] });

      const result = await service.getCategories();

      expect(result).toEqual(['electronics', 'jewelery']);
    });
  });

  describe('getProductsByCategory', () => {
    it('should fetch products for category', async () => {
      mockGet.mockResolvedValue({ data: [mockProducts[0]] });

      const result = await service.getProductsByCategory('electronics');

      expect(result).toEqual([mockProducts[0]]);
      expect(mockGet).toHaveBeenCalledWith('/products/category/electronics');
    });

    it('should lowercase category for API call', async () => {
      mockGet.mockResolvedValue({ data: [] });

      await service.getProductsByCategory('Men\'s Clothing');

      expect(mockGet).toHaveBeenCalledWith('/products/category/men\'s%20clothing');
    });
  });

  describe('transformToCategoryList', () => {
    it('should transform categories to name/slug format', () => {
      const result = service.transformToCategoryList(['electronics', 'men\'s clothing']);

      expect(result).toEqual([
        { name: 'Electronics', slug: 'electronics' },
        { name: 'Men\'s clothing', slug: 'men\'s-clothing' }
      ]);
    });
  });

  describe('sortProducts', () => {
    it('should sort by rating descending', () => {
      const result = service.sortProducts(mockProducts, 'rating');

      expect(result[0].rating.rate).toBeGreaterThanOrEqual(result[1].rating.rate);
    });

    it('should sort by price ascending', () => {
      const result = service.sortProducts(mockProducts, 'price');

      expect(result[0].price).toBeLessThanOrEqual(result[1].price);
    });

    it('should sort by title alphabetically', () => {
      const result = service.sortProducts(mockProducts, 'title');

      expect(result[0].title.localeCompare(result[1].title)).toBeLessThanOrEqual(0);
    });

    it('should return unchanged for unknown sort', () => {
      const result = service.sortProducts(mockProducts, 'unknown' as any);

      expect(result).toEqual(mockProducts);
    });
  });

  describe('filterBySearch', () => {
    it('should filter by title', () => {
      const result = service.filterBySearch(mockProducts, 'Product 1');

      expect(result).toHaveLength(1);
      expect(result[0].title).toBe('Test Product 1');
    });

    it('should filter by description', () => {
      const result = service.filterBySearch(mockProducts, 'Description 2');

      expect(result).toHaveLength(1);
      expect(result[0].title).toBe('Test Product 2');
    });

    it('should filter by category', () => {
      const result = service.filterBySearch(mockProducts, 'electronics');

      expect(result).toHaveLength(1);
      expect(result[0].category).toBe('electronics');
    });

    it('should be case insensitive', () => {
      const result = service.filterBySearch(mockProducts, 'ELECTRONICS');

      expect(result).toHaveLength(1);
    });

    it('should return empty for no match', () => {
      const result = service.filterBySearch(mockProducts, 'nonexistent');

      expect(result).toHaveLength(0);
    });
  });

  describe('getTopRated', () => {
    it('should return top N products by rating', () => {
      const result = service.getTopRated(mockProducts, 1);

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(1); // Highest rating (4.5)
    });

    it('should default to 5 when limit not specified', () => {
      const manyProducts = Array.from({ length: 10 }, (_, i) => ({
        ...mockProducts[0],
        id: i + 1,
        rating: { rate: 5 - i * 0.1, count: 10 }
      }));

      const result = service.getTopRated(manyProducts);

      expect(result).toHaveLength(5);
    });
  });

  describe('paginate', () => {
    it('should return correct page slice', () => {
      const result = service.paginate(mockProducts, 1, 1);

      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe(1);
      expect(result.total).toBe(2);
    });

    it('should return empty for out of range page', () => {
      const result = service.paginate(mockProducts, 5, 10);

      expect(result.data).toHaveLength(0);
      expect(result.total).toBe(2);
    });
  });
});