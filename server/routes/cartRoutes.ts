import { Router } from 'express';
import { requireLogin } from '../middleware/middleware';
import * as CartController from '../controllers/cartController';

const router = Router();

router.use(requireLogin);

router.get('/', CartController.allCartItems);
router.post('/add', CartController.addToCart);
router.post('/remove', CartController.removeFromCart);

export = router;
