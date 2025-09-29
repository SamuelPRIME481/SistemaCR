"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = require("../models/User");
const database_1 = require("../config/database");
const TokenCacheService_1 = require("./TokenCacheService");
const logger_1 = require("../utils/logger");
function generateToken(payload, secret, expiresIn) {
    return jsonwebtoken_1.default.sign(payload, secret, { expiresIn });
}
class AuthService {
    static async login(credentials) {
        const user = await User_1.UserModel.findByEmail(credentials.email);
        if (!user || !user.is_active) {
            throw new Error('Credenciais inválidas');
        }
        const isValidPassword = await User_1.UserModel.verifyPassword(user, credentials.password);
        if (!isValidPassword) {
            throw new Error('Credenciais inválidas');
        }
        const token = generateToken({ userId: user.id, role: user.role }, database_1.config.jwt.secret, database_1.config.jwt.expiresIn);
        TokenCacheService_1.tokenCacheService.addActiveToken(token, {
            userId: user.id,
            userRole: user.role,
            userName: user.name,
            userEmail: user.email
        });
        const { password, ...userWithoutPassword } = user;
        return {
            user: userWithoutPassword,
            token
        };
    }
    static async register(userData) {
        try {
            logger_1.logger.info('Iniciando processo de registro no serviço', {
                email: userData.email,
                name: userData.name,
                role: userData.role
            }, 'AUTH');
            logger_1.logger.debug('Verificando se email já existe', { email: userData.email }, 'AUTH');
            const existingUser = await User_1.UserModel.findByEmail(userData.email);
            if (existingUser) {
                logger_1.logger.warn('Email já cadastrado', { email: userData.email }, 'AUTH');
                throw new Error('Email já cadastrado');
            }
            logger_1.logger.debug('Criando usuário no banco de dados', {
                email: userData.email,
                name: userData.name,
                role: userData.role
            }, 'AUTH');
            const user = await User_1.UserModel.create(userData);
            logger_1.logger.success('Usuário criado no banco de dados', {
                userId: user.id,
                email: user.email,
                role: user.role
            }, 'AUTH');
            logger_1.logger.debug('Gerando token JWT', { userId: user.id }, 'AUTH');
            const token = generateToken({ userId: user.id, role: user.role }, database_1.config.jwt.secret, database_1.config.jwt.expiresIn);
            logger_1.logger.debug('Adicionando token ao cache', { userId: user.id }, 'AUTH');
            TokenCacheService_1.tokenCacheService.addActiveToken(token, {
                userId: user.id,
                userRole: user.role,
                userName: user.name,
                userEmail: user.email
            });
            const { password, ...userWithoutPassword } = user;
            logger_1.logger.success('Registro concluído com sucesso', {
                userId: user.id,
                email: user.email,
                role: user.role
            }, 'AUTH');
            return {
                user: userWithoutPassword,
                token
            };
        }
        catch (error) {
            logger_1.logger.error('Erro no serviço de registro', {
                email: userData.email,
                error: error instanceof Error ? error.message : 'Unknown error',
                stack: error instanceof Error ? error.stack : undefined
            }, 'AUTH');
            throw error;
        }
    }
    static async refreshToken(userId) {
        const user = await User_1.UserModel.findById(userId);
        if (!user || !user.is_active) {
            throw new Error('Usuário não encontrado');
        }
        return generateToken({ userId: user.id, role: user.role }, database_1.config.jwt.secret, database_1.config.jwt.expiresIn);
    }
    static async changePassword(userId, currentPassword, newPassword) {
        const user = await User_1.UserModel.findById(userId);
        if (!user) {
            throw new Error('Usuário não encontrado');
        }
        const isValidPassword = await User_1.UserModel.verifyPassword(user, currentPassword);
        if (!isValidPassword) {
            throw new Error('Senha atual incorreta');
        }
        await User_1.UserModel.updatePassword(userId, newPassword);
    }
    static async resetPassword(email) {
        const user = await User_1.UserModel.findByEmail(email);
        if (!user || !user.is_active) {
            throw new Error('Email não encontrado');
        }
        console.log(`Reset de senha solicitado para: ${email}`);
    }
    static validatePassword(password) {
        const errors = [];
        if (password.length < 6) {
            errors.push('Senha deve ter pelo menos 6 caracteres');
        }
        if (!/[A-Z]/.test(password)) {
            errors.push('Senha deve conter pelo menos uma letra maiúscula');
        }
        if (!/[a-z]/.test(password)) {
            errors.push('Senha deve conter pelo menos uma letra minúscula');
        }
        if (!/[0-9]/.test(password)) {
            errors.push('Senha deve conter pelo menos um número');
        }
        return {
            isValid: errors.length === 0,
            errors
        };
    }
    static validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
    static generateRandomPassword(length = 12) {
        const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
        let password = '';
        for (let i = 0; i < length; i++) {
            password += charset.charAt(Math.floor(Math.random() * charset.length));
        }
        return password;
    }
}
exports.AuthService = AuthService;
//# sourceMappingURL=AuthService.js.map