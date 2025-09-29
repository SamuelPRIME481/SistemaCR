import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { SystemConfigModel } from '../models/SystemConfig';
import { updateSystemConfigSchema } from '../schemas/system';
import { validate } from '../middleware/validation';
import { SystemConfig } from '../types';

export class SystemConfigController {
  static getSystemConfig = asyncHandler(async (req: Request, res: Response) => {
    const config = await SystemConfigModel.getSystemConfig();
    res.json({
      message: 'Configurações do sistema obtidas com sucesso',
      data: config
    });
  });

  static updateSystemConfig = asyncHandler(async (req: Request, res: Response) => {
    const { error, value } = updateSystemConfigSchema.validate(req.body);
    if (error) {
      res.status(400).json({ error: 'Dados inválidos', details: error.details.map(d => d.message) });
      return;
    }

    const updatedConfig = await SystemConfigModel.updateSystemConfig(value as Partial<SystemConfig>);
    res.json({
      message: 'Configurações do sistema atualizadas com sucesso',
      data: updatedConfig
    });
  });

  static getSystemStats = asyncHandler(async (req: Request, res: Response) => {
    const stats = await SystemConfigModel.getSystemStats();
    res.json({
      message: 'Estatísticas do sistema obtidas com sucesso',
      data: stats
    });
  });
}
