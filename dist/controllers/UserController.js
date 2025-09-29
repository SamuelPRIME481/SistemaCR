"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserController = void 0;
const User_1 = require("../models/User");
const errorHandler_1 = require("../middleware/errorHandler");
const AuthService_1 = require("../services/AuthService");
const user_1 = require("../schemas/user");
const joi_1 = __importDefault(require("joi"));
const querySchema = joi_1.default.object({
    page: joi_1.default.number().integer().min(1).default(1),
    limit: joi_1.default.number().integer().min(1).max(100).default(20),
    search: joi_1.default.string().max(255),
    role: joi_1.default.string().valid('user', 'attendant', 'admin')
});
class UserController {
}
exports.UserController = UserController;
_a = UserController;
UserController.create = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { error, value } = user_1.createUserSchema.validate(req.body);
    if (error) {
        res.status(400).json({ error: 'Dados inválidos', details: error.details.map(d => d.message) });
        return;
    }
    const userData = value;
    const passwordValidation = AuthService_1.AuthService.validatePassword(userData.password);
    if (!passwordValidation.isValid) {
        res.status(400).json({
            error: 'Senha inválida',
            details: passwordValidation.errors
        });
        return;
    }
    const existingUser = await User_1.UserModel.findByEmail(userData.email);
    if (existingUser) {
        res.status(409).json({ error: 'Email já cadastrado' });
        return;
    }
    const user = await User_1.UserModel.create(userData);
    const { password, ...userWithoutPassword } = user;
    res.status(201).json({
        message: 'Usuário criado com sucesso',
        data: { user: userWithoutPassword }
    });
});
UserController.findAll = (0, errorHandler_1.asyncHandler)(async (req, res) => {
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
        users = await User_1.UserModel.search(search, limit, offset);
        total = await User_1.UserModel.count();
    }
    else if (role) {
        users = await User_1.UserModel.findByRole(role, limit, offset);
        total = await User_1.UserModel.count();
    }
    else {
        users = await User_1.UserModel.findAll(limit, offset);
        total = await User_1.UserModel.count();
    }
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
UserController.findById = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const userId = parseInt(id);
    if (isNaN(userId)) {
        res.status(400).json({ error: 'ID inválido' });
        return;
    }
    const user = await User_1.UserModel.findById(userId);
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
UserController.update = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const userId = parseInt(id);
    if (isNaN(userId)) {
        res.status(400).json({ error: 'ID inválido' });
        return;
    }
    const userData = req.body;
    if (userData.is_active !== undefined) {
        userData.is_active = Boolean(userData.is_active);
    }
    if (userData.email) {
        const existingUser = await User_1.UserModel.findByEmail(userData.email);
        if (existingUser && existingUser.id !== userId) {
            res.status(409).json({ error: 'Email já cadastrado' });
            return;
        }
    }
    const user = await User_1.UserModel.update(userId, userData);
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
UserController.delete = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const userId = parseInt(id);
    if (isNaN(userId)) {
        res.status(400).json({ error: 'ID inválido' });
        return;
    }
    if (req.user?.id === userId) {
        res.status(400).json({ error: 'Não é possível excluir seu próprio usuário' });
        return;
    }
    const user = await User_1.UserModel.findById(userId);
    if (!user) {
        res.status(404).json({ error: 'Usuário não encontrado' });
        return;
    }
    await User_1.UserModel.delete(userId);
    res.json({
        message: 'Usuário excluído com sucesso'
    });
});
UserController.resetPassword = (0, errorHandler_1.asyncHandler)(async (req, res) => {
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
    const passwordValidation = AuthService_1.AuthService.validatePassword(newPassword);
    if (!passwordValidation.isValid) {
        res.status(400).json({
            error: 'Senha inválida',
            details: passwordValidation.errors
        });
        return;
    }
    const user = await User_1.UserModel.findById(userId);
    if (!user) {
        res.status(404).json({ error: 'Usuário não encontrado' });
        return;
    }
    await User_1.UserModel.updatePassword(userId, newPassword);
    res.json({
        message: 'Senha redefinida com sucesso'
    });
});
UserController.generatePassword = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const password = AuthService_1.AuthService.generateRandomPassword();
    res.json({
        message: 'Senha gerada com sucesso',
        data: { password }
    });
});
UserController.getStats = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const totalUsers = await User_1.UserModel.count();
    const usersByRole = {
        user: (await User_1.UserModel.findByRole('user', 1000, 0)).length,
        attendant: (await User_1.UserModel.findByRole('attendant', 1000, 0)).length,
        admin: (await User_1.UserModel.findByRole('admin', 1000, 0)).length
    };
    res.json({
        message: 'Estatísticas obtidas com sucesso',
        data: {
            totalUsers,
            usersByRole
        }
    });
});
//# sourceMappingURL=UserController.js.map