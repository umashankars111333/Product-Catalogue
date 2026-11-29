import { Router } from 'express';
import { productController } from '../controllers/product.controller';

const router = Router();

router.get('/featured', productController.getFeatured.bind(productController));
router.get('/', productController.getAllProducts.bind(productController));
router.get('/categories', productController.getCategories.bind(productController));
router.get('/search', productController.searchProducts.bind(productController));
router.get('/category/:category', productController.getProductsByCategory.bind(productController));
router.get('/:id', productController.getProductById.bind(productController));

router.post('/enquiries', productController.submitEnquiry.bind(productController));

export default router;