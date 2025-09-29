"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const AuthService_1 = require("../services/AuthService");
const errorHandler_1 = require("../middleware/errorHandler");
const TokenCacheService_1 = require("../services/TokenCacheService");
const database_1 = require("../config/database");
const logger_1 = require("../utils/logger");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const joi_1 = __importDefault(require("joi"));
const loginSchema = joi_1.default.object({
    email: joi_1.default.string().email().required(),
    password: joi_1.default.string().min(6).required()
});
const registerSchema = joi_1.default.object({
    name: joi_1.default.string().min(2).max(255).required(),
    email: joi_1.default.string().email().required(),
    password: joi_1.default.string().min(6).required(),
    role: joi_1.default.string().valid('user', 'attendant', 'admin').default('user')
});
const changePasswordSchema = joi_1.default.object({
    currentPassword: joi_1.default.string().required(),
    newPassword: joi_1.default.string().min(6).required()
});
class AuthController {
}
exports.AuthController = AuthController;
_a = AuthController;
AuthController.login = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const requestId = req.requestId || Math.random().toString(36).substring(7);
    const startTime = Date.now();
    logger_1.logger.info('Tentativa de login iniciada', {
        requestId,
        email: req.body.email,
        ip: req.ip
    }, 'AUTH');
    const { error, value } = loginSchema.validate(req.body);
    if (error) {
        logger_1.logger.warn('Dados de login inválidos', {
            requestId,
            email: req.body.email,
            errors: error.details.map(d => d.message)
        }, 'AUTH');
        res.status(400).json({ error: 'Dados inválidos', details: error.details.map(d => d.message) });
        return;
    }
    const credentials = value;
    try {
        const result = await AuthService_1.AuthService.login(credentials);
        logger_1.logger.success('Login realizado com sucesso', {
            requestId,
            userId: result.user.id,
            email: result.user.email,
            role: result.user.role,
            responseTime: Date.now() - startTime
        }, 'AUTH');
        res.json({
            message: 'Login realizado com sucesso',
            data: result
        });
    }
    catch (error) {
        logger_1.logger.error('Falha no login', {
            requestId,
            email: credentials.email,
            error: error instanceof Error ? error.message : 'Unknown error',
            responseTime: Date.now() - startTime
        }, 'AUTH');
        throw error;
    }
});
AuthController.register = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    try {
        logger_1.logger.info('Iniciando processo de registro', {
            requestId: req.requestId,
            email: req.body.email,
            name: req.body.name,
            role: req.body.role
        }, 'AUTH');
        const { error, value } = registerSchema.validate(req.body);
        if (error) {
            logger_1.logger.warn('Dados de registro inválidos', {
                requestId: req.requestId,
                errors: error.details.map(d => d.message)
            }, 'AUTH');
            res.status(400).json({ error: 'Dados inválidos', details: error.details.map(d => d.message) });
            return;
        }
        const userData = value;
        logger_1.logger.debug('Dados validados para registro', {
            requestId: req.requestId,
            userData: { ...userData, password: '[HIDDEN]' }
        }, 'AUTH');
        const result = await AuthService_1.AuthService.register(userData);
        logger_1.logger.success('Registro realizado com sucesso', {
            requestId: req.requestId,
            userId: result.user.id,
            email: result.user.email,
            role: result.user.role
        }, 'AUTH');
        res.status(201).json({
            message: 'Usuário criado com sucesso',
            data: result
        });
    }
    catch (error) {
        logger_1.logger.error('Erro no processo de registro', {
            requestId: req.requestId,
            error: error instanceof Error ? error.message : 'Unknown error',
            stack: error instanceof Error ? error.stack : undefined
        }, 'AUTH');
        throw error;
    }
});
AuthController.refreshToken = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
        res.status(401).json({ error: 'Usuário não autenticado' });
        return;
    }
    const token = await AuthService_1.AuthService.refreshToken(userId);
    res.json({
        message: 'Token renovado com sucesso',
        data: { token }
    });
});
AuthController.logout = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    console.log('=== LOGOUT CHAMADO ===');
    const token = req.header('Authorization')?.replace('Bearer ', '');
    console.log('Token recebido:', token ? token.substring(0, 20) + '...' : 'Nenhum');
    if (token) {
        const tokenInfo = TokenCacheService_1.tokenCacheService.getUserByToken(token);
        console.log('Token encontrado no cache:', tokenInfo ? `${tokenInfo.userName} (ID: ${tokenInfo.userId})` : 'Não encontrado');
        if (tokenInfo) {
            console.log('Removendo tokens do usuário ID:', tokenInfo.userId);
            TokenCacheService_1.tokenCacheService.removeUserTokens(tokenInfo.userId);
            TokenCacheService_1.tokenCacheService.invalidateToken(token);
            console.log('Logout concluído para:', tokenInfo.userName);
            logger_1.logger.info(`Logout realizado para usuário ${tokenInfo.userName} (ID: ${tokenInfo.userId})`);
        }
        else {
            console.log('Token não encontrado no cache, tentando JWT...');
            try {
                const decoded = jsonwebtoken_1.default.verify(token, database_1.config.jwt.secret);
                console.log('JWT decodificado - UserID:', decoded.userId);
                TokenCacheService_1.tokenCacheService.removeUserTokens(decoded.userId);
                TokenCacheService_1.tokenCacheService.invalidateToken(token);
                console.log('Logout via JWT concluído para UserID:', decoded.userId);
                logger_1.logger.info(`Logout realizado para usuário ID ${decoded.userId} (via JWT)`);
            }
            catch (error) {
                console.log('Erro ao decodificar JWT:', error);
                logger_1.logger.warn('Token inválido durante logout:', error);
            }
        }
    }
    else {
        console.log('Nenhum token fornecido');
    }
    console.log('=== FIM LOGOUT ===');
    res.json({
        message: 'Logout realizado com sucesso'
    });
});
AuthController.changePassword = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { error, value } = changePasswordSchema.validate(req.body);
    if (error) {
        res.status(400).json({ error: 'Dados inválidos', details: error.details.map(d => d.message) });
        return;
    }
    const userId = req.user?.id;
    if (!userId) {
        res.status(401).json({ error: 'Usuário não autenticado' });
        return;
    }
    const { currentPassword, newPassword } = value;
    const passwordValidation = AuthService_1.AuthService.validatePassword(newPassword);
    if (!passwordValidation.isValid) {
        res.status(400).json({
            error: 'Senha inválida',
            details: passwordValidation.errors
        });
        return;
    }
    await AuthService_1.AuthService.changePassword(userId, currentPassword, newPassword);
    res.json({
        message: 'Senha alterada com sucesso'
    });
});
AuthController.resetPassword = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { email } = req.body;
    if (!email || !AuthService_1.AuthService.validateEmail(email)) {
        res.status(400).json({ error: 'Email inválido' });
        return;
    }
    await AuthService_1.AuthService.resetPassword(email);
    res.json({
        message: 'Instruções para redefinição de senha enviadas por email'
    });
});
AuthController.getProfile = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const user = req.user;
    if (!user) {
        res.status(401).json({ error: 'Usuário não autenticado' });
        return;
    }
    res.json({
        message: 'Perfil obtido com sucesso',
        data: { user }
    });
});
AuthController.updateProfile = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
        res.status(401).json({ error: 'Usuário não autenticado' });
        return;
    }
    const { name, email } = req.body;
    if (email && !AuthService_1.AuthService.validateEmail(email)) {
        res.status(400).json({ error: 'Email inválido' });
        return;
    }
    const updateData = {};
    if (name)
        updateData.name = name;
    if (email)
        updateData.email = email;
    const { UserModel } = await Promise.resolve().then(() => __importStar(require('../models/User')));
    const updatedUser = await UserModel.update(userId, updateData);
    if (!updatedUser) {
        res.status(404).json({ error: 'Usuário não encontrado' });
        return;
    }
    const { password, ...userWithoutPassword } = updatedUser;
    res.json({
        message: 'Perfil atualizado com sucesso',
        data: { user: userWithoutPassword }
    });
});
//# sourceMappingURL=AuthController.js.map