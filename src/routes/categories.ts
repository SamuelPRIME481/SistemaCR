import { Router } from 'express';
import { CategoryController } from '../controllers/CategoryController';
import { authenticate, authorize } from '../middleware/auth';
import { validate, validateQuery, validateParams } from '../middleware/validation';
import { createCategorySchema, updateCategorySchema, categoryQuerySchema } from '../schemas/category';
import { UserRole } from '../types';
import Joi from 'joi';

const router = Router();

// Todas as rotas precisam de autenticação
router.use(authenticate);

// Apenas administradores podem gerenciar categorias
router.use(authorize(UserRole.ADMIN));

const paramsSchema = Joi.object({
  id: Joi.number().integer().positive().required()
});

// Rotas para gerenciamento de categorias
router.post('/', validate(createCategorySchema), CategoryController.create);
router.get('/', validateQuery(categoryQuerySchema), CategoryController.findAll);
router.get('/active', CategoryController.findActive);
router.get('/stats', CategoryController.getStats);
router.get('/:id', validateParams(paramsSchema), CategoryController.findById);
router.put('/:id', validateParams(paramsSchema), validate(updateCategorySchema), CategoryController.update);
router.delete('/:id', validateParams(paramsSchema), CategoryController.delete);

export default router;
