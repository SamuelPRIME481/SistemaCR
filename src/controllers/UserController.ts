import { Request, Response } from 'express';
import { UserModel } from '../models/User';
import { CreateUserRequest, UpdateUserRequest, UserRole } from '../types';
import { asyncHandler } from '../middleware/errorHandler';
import { AuthService } from '../services/AuthService';
import { createUserSchema, updateUserSchema } from '../schemas/user';
import Joi from 'joi';


const querySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  search: Joi.string().max(255),
  role: Joi.string().valid('user', 'attendant', 'admin')
});

export class UserController {
  static create = asyncHandler(async (req: Request, res: Response) => {
    const { error, value } = createUserSchema.validate(req.body);
    if (error) {
      res.status(400).json({ error: 'Dados inválidos', details: error.details.map(d => d.message) });
      return;
    }

    const userData = value as CreateUserRequest;
    
    // Validar senha
    const passwordValidation = AuthService.validatePassword(userData.password);
    if (!passwordValidation.isValid) {
      res.status(400).json({ 
        error: 'Senha inválida', 
        details: passwordValidation.errors 
      });
      return;
    }

    // Verificar se email já existe
    const existingUser = await UserModel.findByEmail(userData.email);
    if (existingUser) {
      res.status(409).json({ error: 'Email já cadastrado' });
      return;
    }

    const user = await UserModel.create(userData);
    const { password, ...userWithoutPassword } = user;
    
    res.status(201).json({
      message: 'Usuário criado com sucesso',
      data: { user: userWithoutPassword }
    });
  });

  static findAll = asyncHandler(async (req: Request, res: Response) => {
    const { error, value } = querySchema.validate(req.query);
    if (error) {
      res.status(400).json({ error: 'Parâmetros inválidos', details: error.details.map(d => d.message) });
      return;
    }

    const { page, limit, search, role } = value;
    const offset = (page - 1) * limit;

    let users;
    let total;

    if (search) {
      users = await UserModel.search(search, limit, offset);
      total = await UserModel.count(); // Simplificado para busca
    } else if (role) {
      users = await UserModel.findByRole(role as UserRole, limit, offset);
      total = await UserModel.count(); // Simplificado para filtro por role
    } else {
      users = await UserModel.findAll(limit, offset);
      total = await UserModel.count();
    }

    // Remover senhas dos usuários
    const usersWithoutPasswords = users.map(user => {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });

    res.json({
      message: 'Usuários obtidos com sucesso',
      data: {
        data: usersWithoutPasswords,
        total_pages: Math.ceil(total / limit),
        page: page,
        total: total
      }
    });
  });

  static findById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const userId = parseInt(id);

    if (isNaN(userId)) {
      res.status(400).json({ error: 'ID inválido' });
      return;
    }

    const user = await UserModel.findById(userId);
    if (!user) {
      res.status(404).json({ error: 'Usuário não encontrado' });
      return;
    }

    const { password, ...userWithoutPassword } = user;
    
    res.json({
      message: 'Usuário obtido com sucesso',
      data: { user: userWithoutPassword }
    });
  });

  static update = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const userId = parseInt(id);

    if (isNaN(userId)) {
      res.status(400).json({ error: 'ID inválido' });
      return;
    }

    // A validação já foi feita pelo middleware, então usamos req.body diretamente
    const userData = req.body as UpdateUserRequest;
    
    // Normalizar is_active para boolean se vier como número
    if (userData.is_active !== undefined) {
      userData.is_active = Boolean(userData.is_active);
    }

    // Verificar se email já existe (se estiver sendo alterado)
    if (userData.email) {
      const existingUser = await UserModel.findByEmail(userData.email);
      if (existingUser && existingUser.id !== userId) {
        res.status(409).json({ error: 'Email já cadastrado' });
        return;
      }
    }

    const user = await UserModel.update(userId, userData);
    if (!user) {
      res.status(404).json({ error: 'Usuário não encontrado' });
      return;
    }

    const { password, ...userWithoutPassword } = user;
    
    res.json({
      message: 'Usuário atualizado com sucesso',
      data: { user: userWithoutPassword }
    });
  });

  static delete = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const userId = parseInt(id);

    if (isNaN(userId)) {
      res.status(400).json({ error: 'ID inválido' });
      return;
    }

    // Verificar se é o próprio usuário
    if (req.user?.id === userId) {
      res.status(400).json({ error: 'Não é possível excluir seu próprio usuário' });
      return;
    }

    const user = await UserModel.findById(userId);
    if (!user) {
      res.status(404).json({ error: 'Usuário não encontrado' });
      return;
    }

    await UserModel.delete(userId);
    
    res.json({
      message: 'Usuário excluído com sucesso'
    });
  });

  static resetPassword = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const userId = parseInt(id);

    if (isNaN(userId)) {
      res.status(400).json({ error: 'ID inválido' });
      return;
    }

    const { newPassword } = req.body;
    
    if (!newPassword) {
      res.status(400).json({ error: 'Nova senha é obrigatória' });
      return;
    }

    // Validar nova senha
    const passwordValidation = AuthService.validatePassword(newPassword);
    if (!passwordValidation.isValid) {
      res.status(400).json({ 
        error: 'Senha inválida', 
        details: passwordValidation.errors 
      });
      return;
    }

    const user = await UserModel.findById(userId);
    if (!user) {
      res.status(404).json({ error: 'Usuário não encontrado' });
      return;
    }

    await UserModel.updatePassword(userId, newPassword);
    
    res.json({
      message: 'Senha redefinida com sucesso'
    });
  });

  static generatePassword = asyncHandler(async (req: Request, res: Response) => {
    const password = AuthService.generateRandomPassword();
    
    res.json({
      message: 'Senha gerada com sucesso',
      data: { password }
    });
  });

  static getStats = asyncHandler(async (req: Request, res: Response) => {
    const totalUsers = await UserModel.count();
    
    // Contar por role
    const usersByRole = {
      user: (await UserModel.findByRole('user' as UserRole, 1000, 0)).length,
      attendant: (await UserModel.findByRole('attendant' as UserRole, 1000, 0)).length,
      admin: (await UserModel.findByRole('admin' as UserRole, 1000, 0)).length
    };

    res.json({
      message: 'Estatísticas obtidas com sucesso',
      data: {
        totalUsers,
        usersByRole
      }
    });
  });
}
