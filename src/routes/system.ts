import { Router } from 'express';
import { SystemConfigController } from '../controllers/SystemConfigController';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { updateSystemConfigSchema } from '../schemas/system';
import { UserRole } from '../types';

const router = Router();

// Todas as rotas precisam de autenticação
router.use(authenticate);

// Apenas administradores podem acessar configurações do sistema
router.use(authorize(UserRole.ADMIN));

// Rotas de configuração do sistema
router.get('/config', SystemConfigController.getSystemConfig);
router.put('/config', validate(updateSystemConfigSchema), SystemConfigController.updateSystemConfig);
router.get('/stats', SystemConfigController.getSystemStats);

export default router;
