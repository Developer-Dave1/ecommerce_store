import { Router } from 'express';
import { handleValidationErrors } from '../middleware/middleware';
import { validateCreateLogin, validateLogin } from '../validators/validators';
import * as UserController from '../controllers/userController';

const router = Router();

router.post('/login', validateLogin, handleValidationErrors, UserController.login);
router.post('/signup', validateCreateLogin, handleValidationErrors, UserController.createUser);
router.post('/logout', UserController.logout);

export = router;
