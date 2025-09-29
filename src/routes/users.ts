import { Router } from 'express';
import { UserController } from '../controllers/UserController';
import { authenticate, authorize } from '../middleware/auth';
import { validate, validateQuery, validateParams } from '../middleware/validation';
import { createUserSchema, updateUserSchema, changePasswordSchema, userQuerySchema } from '../schemas/user';
import { UserRole } from '../types';
import Joi from 'joi';

const router = Router();

// Todas as rotas precisam de autenticação
router.use(authenticate);

// Apenas administradores podem gerenciar usuários
router.use(authorize(UserRole.ADMIN));

const paramsSchema = Joi.object({
  id: Joi.string().pattern(/^\d+$/).required()
});

router.post('/', validate(createUserSchema), UserController.create);
router.get('/', validateQuery(userQuerySchema), UserController.findAll);
router.get('/stats', UserController.getStats);
router.get('/generate-password', UserController.generatePassword);
router.get('/:id', validateParams(paramsSchema), UserController.findById);
router.put('/:id', validateParams(paramsSchema), validate(updateUserSchema), UserController.update);
router.delete('/:id', validateParams(paramsSchema), UserController.delete);
router.post('/:id/reset-password', validateParams(paramsSchema), validate(changePasswordSchema), UserController.resetPassword);

export default router;
