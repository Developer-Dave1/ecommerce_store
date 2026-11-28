import { Router } from 'express';
import * as ProductController from '../controllers/productsController';
import { isAdmin } from '../middleware/middleware';
import { validateProductDescription, validateProductName } from '../validators/validators';

const router = Router();

router.use(isAdmin);

router.put('/:product_id', ProductController.updateProduct);

router.post('/', ProductController.deleteProduct);
router.post('/:product_id/changequantity', ProductController.inventoryChangeQuantity);
router.post('/:product_id/changename', validateProductName, ProductController.changeProductName);
router.post('/:product_id/changedescription', validateProductDescription, ProductController.changeProductDescription);
router.post('/:product_id/changeprice', ProductController.changeProductPrice);

export = router;
