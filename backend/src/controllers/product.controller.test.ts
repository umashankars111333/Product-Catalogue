import { Request, Response, NextFunction } from 'express';
import { ProductController } from './product.controller';
import { fakeStoreService } from '../services/fakestore.service';
import { enquiryService } from '../services/enquiry.service';

jest.mock('../services/fakestore.service');
jest.mock('../services/enquiry.service');

describe('ProductController', () => {
  let controller: ProductController;
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;
  let jsonMock: jest.Mock;
  let statusMock: jest.Mock;

  beforeEach(() => {
    controller = new ProductController();
    jsonMock = jest.fn();
    statusMock = jest.fn().mockReturnValue({ json: jsonMock });
    mockReq = {
      query: {},
      params: {},
      body: {}
    };
    mockRes = {
      json: jsonMock,
      status: statusMock
    };
    mockNext = jest.fn();
    jest.clearAllMocks();
  });

  describe('getFeatured', () => {
    it('should return featured products with default limit', async () => {
      const mockProducts = [{ id: 1, title: 'Test', price: 10, description: '', category: 'electronics', image: '', rating: { rate: 4, count: 1 } }];
      (fakeStoreService.getAllProducts as jest.Mock).mockResolvedValue(mockProducts);
      (fakeStoreService.getTopRated as jest.Mock).mockReturnValue(mockProducts.slice(0, 5));

      await controller.getFeatured(mockReq as Request, mockRes as Response, mockNext);

      expect(fakeStoreService.getAllProducts).toHaveBeenCalled();
      expect(fakeStoreService.getTopRated).toHaveBeenCalledWith(mockProducts, 5);
      expect(jsonMock).toHaveBeenCalledWith(mockProducts.slice(0, 5));
    });

    it('should use custom limit from query', async () => {
      (fakeStoreService.getAllProducts as jest.Mock).mockResolvedValue([]);
      (fakeStoreService.getTopRated as jest.Mock).mockReturnValue([]);

      mockReq.query = { limit: '3' };

      await controller.getFeatured(mockReq as Request, mockRes as Response, mockNext);

      expect(fakeStoreService.getTopRated).toHaveBeenCalledWith([], 3);
    });
  });

  describe('getAllProducts', () => {
    const mockProducts = [
      { id: 1, title: 'A', price: 10, description: '', category: 'electronics', image: '', rating: { rate: 4, count: 1 } },
      { id: 2, title: 'B', price: 20, description: '', category: 'jewelery', image: '', rating: { rate: 3, count: 2 } }
    ];

    it('should return paginated products', async () => {
      (fakeStoreService.getAllProducts as jest.Mock).mockResolvedValue(mockProducts);
      (fakeStoreService.sortProducts as jest.Mock).mockReturnValue(mockProducts);
      (fakeStoreService.paginate as jest.Mock).mockReturnValue({ data: mockProducts, total: 2 });

      await controller.getAllProducts(mockReq as Request, mockRes as Response, mockNext);

      expect(jsonMock).toHaveBeenCalledWith(expect.objectContaining({
        data: mockProducts,
        total: 2,
        page: 1,
        limit: 20
      }));
    });

    it('should filter by category', async () => {
      (fakeStoreService.getAllProducts as jest.Mock).mockResolvedValue(mockProducts);
      (fakeStoreService.sortProducts as jest.Mock).mockReturnValue(mockProducts);
      (fakeStoreService.paginate as jest.Mock).mockReturnValue({ data: [mockProducts[0]], total: 1 });

      mockReq.query = { category: 'electronics' };

      await controller.getAllProducts(mockReq as Request, mockRes as Response, mockNext);

      expect(fakeStoreService.paginate).toHaveBeenCalledWith(
        expect.arrayContaining([expect.objectContaining({ category: 'electronics' })]),
        1,
        20
      );
    });

    it('should handle sort parameter', async () => {
      (fakeStoreService.getAllProducts as jest.Mock).mockResolvedValue(mockProducts);
      (fakeStoreService.sortProducts as jest.Mock).mockReturnValue(mockProducts);
      (fakeStoreService.paginate as jest.Mock).mockReturnValue({ data: mockProducts, total: 2 });

      mockReq.query = { sort: 'price' };

      await controller.getAllProducts(mockReq as Request, mockRes as Response, mockNext);

      expect(fakeStoreService.sortProducts).toHaveBeenCalledWith(mockProducts, 'price');
    });
  });

  describe('getProductById', () => {
    it('should return product by id', async () => {
      const mockProduct = { id: 1, title: 'Test', price: 10, description: '', category: 'electronics', image: '', rating: { rate: 4, count: 1 } };
      (fakeStoreService.getProductById as jest.Mock).mockResolvedValue(mockProduct);

      mockReq.params = { id: '1' };

      await controller.getProductById(mockReq as Request, mockRes as Response, mockNext);

      expect(fakeStoreService.getProductById).toHaveBeenCalledWith(1);
      expect(jsonMock).toHaveBeenCalledWith(mockProduct);
    });

    it('should return 400 for invalid id', async () => {
      mockReq.params = { id: 'abc' };

      await controller.getProductById(mockReq as Request, mockRes as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({ message: 'Invalid product ID' });
    });
  });

  describe('getCategories', () => {
    it('should return transformed categories', async () => {
      (fakeStoreService.getCategories as jest.Mock).mockResolvedValue(['electronics', 'jewelery']);
      (fakeStoreService.transformToCategoryList as jest.Mock).mockReturnValue([
        { name: 'Electronics', slug: 'electronics' },
        { name: 'Jewelery', slug: 'jewelery' }
      ]);

      await controller.getCategories(mockReq as Request, mockRes as Response, mockNext);

      expect(jsonMock).toHaveBeenCalledWith([
        { name: 'Electronics', slug: 'electronics' },
        { name: 'Jewelery', slug: 'jewelery' }
      ]);
    });
  });

  describe('getProductsByCategory', () => {
    it('should return products for category with pagination', async () => {
      const mockProducts = [{ id: 1, title: 'Test', price: 10, description: '', category: 'electronics', image: '', rating: { rate: 4, count: 1 } }];
      (fakeStoreService.getProductsByCategory as jest.Mock).mockResolvedValue(mockProducts);
      (fakeStoreService.sortProducts as jest.Mock).mockReturnValue(mockProducts);
      (fakeStoreService.paginate as jest.Mock).mockReturnValue({ data: mockProducts, total: 1 });

      mockReq.params = { category: 'electronics' };

      await controller.getProductsByCategory(mockReq as Request, mockRes as Response, mockNext);

      expect(fakeStoreService.getProductsByCategory).toHaveBeenCalledWith('electronics');
      expect(jsonMock).toHaveBeenCalledWith(expect.objectContaining({
        data: mockProducts,
        total: 1,
        category: 'electronics'
      }));
    });

    it('should decode URI component for category', async () => {
      (fakeStoreService.getProductsByCategory as jest.Mock).mockResolvedValue([]);
      (fakeStoreService.sortProducts as jest.Mock).mockReturnValue([]);
      (fakeStoreService.paginate as jest.Mock).mockReturnValue({ data: [], total: 0 });

      mockReq.params = { category: 'men%27s%20clothing' };

      await controller.getProductsByCategory(mockReq as Request, mockRes as Response, mockNext);

      expect(fakeStoreService.getProductsByCategory).toHaveBeenCalledWith('men\'s clothing');
    });
  });

  describe('searchProducts', () => {
    it('should return 400 for empty query', async () => {
      mockReq.query = { q: '' };

      await controller.searchProducts(mockReq as Request, mockRes as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({ message: 'Search query is required' });
    });

    it('should return paginated search results', async () => {
      const mockProducts = [{ id: 1, title: 'Test Product', price: 10, description: '', category: 'electronics', image: '', rating: { rate: 4, count: 1 } }];
      (fakeStoreService.getAllProducts as jest.Mock).mockResolvedValue(mockProducts);
      (fakeStoreService.filterBySearch as jest.Mock).mockReturnValue(mockProducts);
      (fakeStoreService.sortProducts as jest.Mock).mockReturnValue(mockProducts);
      (fakeStoreService.paginate as jest.Mock).mockReturnValue({ data: mockProducts, total: 1 });

      mockReq.query = { q: 'test' };

      await controller.searchProducts(mockReq as Request, mockRes as Response, mockNext);

      expect(jsonMock).toHaveBeenCalledWith(expect.objectContaining({
        data: mockProducts,
        total: 1,
        query: 'test'
      }));
    });
  });

  describe('submitEnquiry', () => {
    it('should return 400 for invalid data', async () => {
      mockReq.body = { name: 'A', email: 'invalid', message: 'short' };

      await controller.submitEnquiry(mockReq as Request, mockRes as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith(expect.objectContaining({
        message: 'Validation failed'
      }));
    });

    it('should submit valid enquiry', async () => {
      const validEnquiry = {
        name: 'John Doe',
        email: 'john@example.com',
        phone: '1234567890',
        message: 'Interested in this product',
        productId: 1,
        productTitle: 'Test Product'
      };
      mockReq.body = validEnquiry;

      (enquiryService.submitEnquiry as jest.Mock).mockResolvedValue({
        success: true,
        message: 'Enquiry submitted'
      });

      await controller.submitEnquiry(mockReq as Request, mockRes as Response, mockNext);

      expect(enquiryService.submitEnquiry).toHaveBeenCalledWith(validEnquiry);
      expect(statusMock).toHaveBeenCalledWith(201);
      expect(jsonMock).toHaveBeenCalledWith({ success: true, message: 'Enquiry submitted' });
    });
  });
});