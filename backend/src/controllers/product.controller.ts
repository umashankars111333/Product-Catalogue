import { Request, Response, NextFunction } from 'express';
import { fakeStoreService } from '../services/fakestore.service';
import { enquiryService } from '../services/enquiry.service';
import { EnquiryInput } from '../types/product';
import { z } from 'zod';

const enquirySchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  message: z.string().min(10, 'Message must be at least 10 characters'),
  productId: z.number().int().positive('Invalid product ID'),
  productTitle: z.string().min(1, 'Product title is required'),
});

export class ProductController {
  async getFeatured(req: Request, res: Response, next: NextFunction) {
    try {
      const limit = parseInt(req.query.limit as string) || 5;
      const products = await fakeStoreService.getAllProducts();
      const featured = fakeStoreService.getTopRated(products, limit);
      res.json(featured);
    } catch (error) {
      next(error);
    }
  }

  async getAllProducts(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const sort = req.query.sort as string;
      const category = req.query.category as string;

      const products = await fakeStoreService.getAllProducts();
      let filtered = fakeStoreService.sortProducts(products, sort);

      if (category) {
        filtered = filtered.filter((p) => p.category.toLowerCase() === category.toLowerCase());
      }

      const { data, total } = fakeStoreService.paginate(filtered, page, limit);
      res.json({ data, total, page, limit });
    } catch (error) {
      next(error);
    }
  }

  async getProductById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(400).json({ message: 'Invalid product ID' });
      }

      const product = await fakeStoreService.getProductById(id);
      res.json(product);
    } catch (error) {
      next(error);
    }
  }

  async getCategories(req: Request, res: Response, next: NextFunction) {
    try {
      const categories = await fakeStoreService.getCategories();
      const transformed = fakeStoreService.transformToCategoryList(categories);
      res.json(transformed);
    } catch (error) {
      next(error);
    }
  }

  async getProductsByCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const category = decodeURIComponent(req.params.category);
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const sort = req.query.sort as string;

      const products = await fakeStoreService.getProductsByCategory(category);
      const sorted = fakeStoreService.sortProducts(products, sort);
      const { data, total } = fakeStoreService.paginate(sorted, page, limit);

      res.json({ data, total, page, limit, category });
    } catch (error) {
      next(error);
    }
  }

  async searchProducts(req: Request, res: Response, next: NextFunction) {
    try {
      const query = req.query.q as string;
      if (!query || query.trim().length === 0) {
        return res.status(400).json({ message: 'Search query is required' });
      }

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const sort = req.query.sort as string;

      const products = await fakeStoreService.getAllProducts();
      const filtered = fakeStoreService.filterBySearch(products, query);
      const sorted = fakeStoreService.sortProducts(filtered, sort);
      const { data, total } = fakeStoreService.paginate(sorted, page, limit);

      res.json({ data, total, page, limit, query });
    } catch (error) {
      next(error);
    }
  }

  async submitEnquiry(req: Request, res: Response, next: NextFunction) {
    try {
      const data = enquirySchema.parse(req.body) as EnquiryInput;
      const result = await enquiryService.submitEnquiry(data);
      res.status(201).json(result);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          message: 'Validation failed',
          errors: error.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
        });
      }
      next(error);
    }
  }
}

export const productController = new ProductController();