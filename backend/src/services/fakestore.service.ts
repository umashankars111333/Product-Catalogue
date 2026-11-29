import axios from 'axios';
import { config } from '../config';
import { FakeStoreProduct, Category } from '../types/product';

const FAKESTORE_BASE_URL = 'https://fakestoreapi.com';

class FakeStoreService {
  private client = axios.create({
    baseURL: FAKESTORE_BASE_URL,
    timeout: 10000,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  async getAllProducts(): Promise<FakeStoreProduct[]> {
    try {
      const response = await this.client.get<FakeStoreProduct[]>('/products');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch products from Fake Store API:', error);
      throw new Error('Failed to fetch products from external API');
    }
  }

  async getProductById(id: number): Promise<FakeStoreProduct> {
    try {
      const response = await this.client.get<FakeStoreProduct>(`/products/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch product ${id} from Fake Store API:`, error);
      throw new Error('Product not found');
    }
  }

  async getCategories(): Promise<string[]> {
    try {
      const response = await this.client.get<string[]>('/products/categories');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch categories from Fake Store API:', error);
      throw new Error('Failed to fetch categories');
    }
  }

  async getProductsByCategory(category: string): Promise<FakeStoreProduct[]> {
    try {
      // Fake Store API expects lowercase category names (e.g., "men's clothing")
      const apiCategory = category.toLowerCase();
      const response = await this.client.get<FakeStoreProduct[]>(`/products/category/${encodeURIComponent(apiCategory)}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch products for category ${category}:`, error);
      throw new Error('Failed to fetch category products');
    }
  }

  transformToCategoryList(categories: string[]): Category[] {
    return categories.map((cat) => ({
      name: cat.charAt(0).toUpperCase() + cat.slice(1),
      slug: cat.toLowerCase().replace(/\s+/g, '-'),
    }));
  }

  sortProducts(products: FakeStoreProduct[], sort?: string): FakeStoreProduct[] {
    const sorted = [...products];
    switch (sort) {
      case 'rating':
        return sorted.sort((a, b) => b.rating.rate - a.rating.rate);
      case 'price':
        return sorted.sort((a, b) => a.price - b.price);
      case 'title':
        return sorted.sort((a, b) => a.title.localeCompare(b.title));
      default:
        return sorted;
    }
  }

  filterBySearch(products: FakeStoreProduct[], query: string): FakeStoreProduct[] {
    const lowerQuery = query.toLowerCase();
    return products.filter(
      (product) =>
        product.title.toLowerCase().includes(lowerQuery) ||
        product.description.toLowerCase().includes(lowerQuery) ||
        product.category.toLowerCase().includes(lowerQuery)
    );
  }

  getTopRated(products: FakeStoreProduct[], limit = 5): FakeStoreProduct[] {
    return this.sortProducts(products, 'rating').slice(0, limit);
  }

  paginate(products: FakeStoreProduct[], page = 1, limit = 20): { data: FakeStoreProduct[]; total: number } {
    const start = (page - 1) * limit;
    const end = start + limit;
    return {
      data: products.slice(start, end),
      total: products.length,
    };
  }
}

export const fakeStoreService = new FakeStoreService();
export { FakeStoreService };