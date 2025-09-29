"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = exports.requireRole = exports.optionalAuth = exports.authorize = exports.authenticate = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = require("../models/User");
const database_1 = require("../config/database");
const TokenCacheService_1 = require("../services/TokenCacheService");
const logger_1 = require("../utils/logger");
const authenticate = async (req, res, next) => {
    const startTime = Date.now();
    const requestId = Math.random().toString(36).substring(7);
    try {
        logger_1.logger.debug('Iniciando autenticação', { requestId, ip: req.ip, userAgent: req.get('User-Agent') }, 'AUTH');
        const token = req.header('Authorization')?.replace('Bearer ', '');
        if (!token) {
            logger_1.logger.warn('Tentativa de acesso sem token', { requestId, ip: req.ip }, 'AUTH');
            res.status(401).json({ error: 'Token de acesso necessário' });
            return;
        }
        logger_1.logger.debug('Token recebido', { requestId, tokenPrefix: token.substring(0, 20) + '...' }, 'AUTH');
        if (TokenCacheService_1.tokenCacheService.isTokenInvalidated(token)) {
            logger_1.logger.warn('Token invalidado rejeitado', { requestId, tokenPrefix: token.substring(0, 20) + '...' }, 'AUTH');
            res.status(401).json({ error: 'Token inválido' });
            return;
        }
        const cachedUser = TokenCacheService_1.tokenCacheService.getUserByToken(token);
        if (cachedUser) {
            logger_1.logger.debug('Usuário encontrado no cache', { requestId, userId: cachedUser.userId, role: cachedUser.userRole }, 'AUTH');
            req.user = {
                id: cachedUser.userId,
                name: cachedUser.userName,
                email: cachedUser.userEmail,
                role: cachedUser.userRole,
                is_active: true,
                created_at: new Date(),
                updated_at: new Date()
            };
            logger_1.logger.success('Autenticação via cache bem-sucedida', {
                requestId,
                userId: cachedUser.userId,
                responseTime: Date.now() - startTime
            }, 'AUTH');
            next();
            return;
        }
        logger_1.logger.debug('Token não encontrado no cache, verificando JWT', { requestId }, 'AUTH');
        const decoded = jsonwebtoken_1.default.verify(token, database_1.config.jwt.secret);
        logger_1.logger.debug('JWT decodificado com sucesso', { requestId, userId: decoded.userId }, 'AUTH');
        const user = await User_1.UserModel.findById(decoded.userId);
        if (!user || !user.is_active) {
            logger_1.logger.warn('Usuário não encontrado ou inativo', {
                requestId,
                userId: decoded.userId,
                userExists: !!user,
                isActive: user?.is_active
            }, 'AUTH');
            res.status(401).json({ error: 'Token inválido' });
            return;
        }
        logger_1.logger.debug('Usuário encontrado no banco', { requestId, userId: user.id, role: user.role }, 'AUTH');
        TokenCacheService_1.tokenCacheService.addActiveToken(token, {
            userId: user.id,
            userRole: user.role,
            userName: user.name,
            userEmail: user.email
        });
        logger_1.logger.debug('Token adicionado ao cache', { requestId, userId: user.id }, 'AUTH');
        const { password, ...userWithoutPassword } = user;
        req.user = userWithoutPassword;
        logger_1.logger.success('Autenticação bem-sucedida', {
            requestId,
            userId: user.id,
            role: user.role,
            responseTime: Date.now() - startTime
        }, 'AUTH');
        next();
    }
    catch (error) {
        logger_1.logger.error('Erro na autenticação', {
            requestId,
            error: error instanceof Error ? error.message : 'Unknown error',
            stack: error instanceof Error ? error.stack : undefined,
            responseTime: Date.now() - startTime
        }, 'AUTH');
        res.status(401).json({ error: 'Token inválido' });
    }
};
exports.authenticate = authenticate;
const authorize = (...roles) => {
    return (req, res, next) => {
        const requestId = Math.random().toString(36).substring(7);
        logger_1.logger.debug('Iniciando verificação de autorização', {
            requestId,
            userId: req.user?.id,
            userRole: req.user?.role,
            requiredRoles: roles
        }, 'AUTH');
        if (!req.user) {
            logger_1.logger.warn('Tentativa de acesso sem usuário autenticado', { requestId }, 'AUTH');
            res.status(401).json({ error: 'Usuário não autenticado' });
            return;
        }
        if (!roles.includes(req.user.role)) {
            logger_1.logger.warn('Acesso negado - role insuficiente', {
                requestId,
                userId: req.user.id,
                userRole: req.user.role,
                requiredRoles: roles
            }, 'AUTH');
            res.status(403).json({ error: 'Acesso negado' });
            return;
        }
        logger_1.logger.success('Autorização bem-sucedida', {
            requestId,
            userId: req.user.id,
            userRole: req.user.role
        }, 'AUTH');
        next();
    };
};
exports.authorize = authorize;
const optionalAuth = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
        if (token) {
            const decoded = jsonwebtoken_1.default.verify(token, database_1.config.jwt.secret);
            const user = await User_1.UserModel.findById(decoded.userId);
            if (user && user.is_active) {
                const { password, ...userWithoutPassword } = user;
                req.user = userWithoutPassword;
            }
        }
        next();
    }
    catch (error) {
        next();
    }
};
exports.optionalAuth = optionalAuth;
const requireRole = (...roles) => {
    return (0, exports.authorize)(...roles);
};
exports.requireRole = requireRole;
exports.authMiddleware = exports.authenticate;
//# sourceMappingURL=auth.js.map