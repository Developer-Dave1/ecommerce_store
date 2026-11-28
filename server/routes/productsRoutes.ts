import { Router } from 'express';
import * as ProductController from '../controllers/productsController';
import * as ReviewsControllers from '../controllers/reviewsControllers';
import { handleValidationErrors } from '../middleware/middleware';
import { validateReview } from '../validators/validators';

const router = Router();

router.get('/', ProductController.viewProducts);
router.get('/category/:product_type', ProductController.getProductsByType);
router.get('/item/:product_id', ProductController.getSingleProduct);
router.get('/item/:product_id/reviews', ReviewsControllers.getProductReviews);

router.post(
  '/item/:product_id/review',
  validateReview,
  handleValidationErrors,
  ReviewsControllers.postReview
);

router.post('/item/:product_id/review/delete', ReviewsControllers.deleteUserReview);

export = router;
