"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.tokenCacheService = void 0;
const logger_1 = require("../utils/logger");
class TokenCacheService {
    constructor() {
        this.activeTokens = new Map();
        this.invalidatedTokens = new Set();
        this.cleanupInterval = null;
        this.cleanupInterval = setInterval(() => {
            this.cleanupInactiveTokens();
        }, 120000);
    }
    addActiveToken(token, userInfo) {
        this.activeTokens.set(token, {
            ...userInfo,
            lastSeen: new Date(),
            isActive: true
        });
        logger_1.logger.debug(`Token ativo adicionado para usuário ${userInfo.userName} (ID: ${userInfo.userId})`);
    }
    isTokenActive(token) {
        if (this.invalidatedTokens.has(token)) {
            console.log(`Token invalidado detectado: ${token.substring(0, 20)}...`);
            return false;
        }
        const tokenInfo = this.activeTokens.get(token);
        if (!tokenInfo) {
            console.log(`Token não encontrado no cache: ${token.substring(0, 20)}...`);
            return false;
        }
        const now = new Date();
        const timeDiff = now.getTime() - tokenInfo.lastSeen.getTime();
        const isRecent = timeDiff < 5 * 60 * 1000;
        if (!isRecent) {
            this.activeTokens.delete(token);
            console.log(`Token expirado removido: ${token.substring(0, 20)}...`);
            return false;
        }
        tokenInfo.lastSeen = now;
        console.log(`Token ativo: ${token.substring(0, 20)}... para ${tokenInfo.userName}`);
        return true;
    }
    invalidateToken(token) {
        this.invalidatedTokens.add(token);
        logger_1.logger.debug(`Token invalidado: ${token.substring(0, 20)}...`);
    }
    isTokenInvalidated(token) {
        return this.invalidatedTokens.has(token);
    }
    getUserByToken(token) {
        const tokenInfo = this.activeTokens.get(token);
        if (!tokenInfo || !this.isTokenActive(token)) {
            return null;
        }
        return tokenInfo;
    }
    removeToken(token) {
        const tokenInfo = this.activeTokens.get(token);
        if (tokenInfo) {
            logger_1.logger.debug(`Token removido para usuário ${tokenInfo.userName} (ID: ${tokenInfo.userId})`);
            this.activeTokens.delete(token);
        }
        else {
            logger_1.logger.warn(`Tentativa de remover token não encontrado no cache`);
        }
    }
    removeUserTokens(userId) {
        const tokensToRemove = [];
        for (const [token, tokenInfo] of this.activeTokens) {
            if (tokenInfo.userId === userId) {
                tokensToRemove.push(token);
            }
        }
        tokensToRemove.forEach(token => {
            const tokenInfo = this.activeTokens.get(token);
            if (tokenInfo) {
                logger_1.logger.debug(`Token removido para usuário ${tokenInfo.userName} (ID: ${tokenInfo.userId})`);
                this.activeTokens.delete(token);
                this.invalidateToken(token);
            }
        });
        if (tokensToRemove.length > 0) {
            logger_1.logger.info(`${tokensToRemove.length} tokens removidos para usuário ID ${userId}`);
        }
        else {
            logger_1.logger.warn(`Nenhum token encontrado para usuário ID ${userId}`);
        }
    }
    getOnlineUsers() {
        const now = new Date();
        const onlineUsers = [];
        for (const [token, tokenInfo] of this.activeTokens) {
            const timeDiff = now.getTime() - tokenInfo.lastSeen.getTime();
            if (timeDiff < 5 * 60 * 1000) {
                onlineUsers.push(tokenInfo);
            }
        }
        return onlineUsers;
    }
    getOnlineUsersByRole(role) {
        return this.getOnlineUsers().filter(user => user.userRole === role);
    }
    getOnlineStats() {
        const onlineUsers = this.getOnlineUsers();
        const byRole = {};
        onlineUsers.forEach(user => {
            byRole[user.userRole] = (byRole[user.userRole] || 0) + 1;
        });
        return {
            total: onlineUsers.length,
            byRole,
            users: onlineUsers
        };
    }
    cleanupInactiveTokens() {
        const now = new Date();
        const inactiveTokens = [];
        for (const [token, tokenInfo] of this.activeTokens) {
            const timeDiff = now.getTime() - tokenInfo.lastSeen.getTime();
            if (timeDiff >= 5 * 60 * 1000) {
                inactiveTokens.push(token);
            }
        }
        inactiveTokens.forEach(token => {
            this.activeTokens.delete(token);
        });
        if (inactiveTokens.length > 0) {
            logger_1.logger.info(`${inactiveTokens.length} tokens inativos removidos`);
        }
    }
    getCacheStats() {
        const now = new Date();
        let activeCount = 0;
        for (const tokenInfo of this.activeTokens.values()) {
            const timeDiff = now.getTime() - tokenInfo.lastSeen.getTime();
            if (timeDiff < 5 * 60 * 1000) {
                activeCount++;
            }
        }
        return {
            totalTokens: this.activeTokens.size,
            activeTokens: activeCount,
            memoryUsage: process.memoryUsage().heapUsed
        };
    }
    destroy() {
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval);
        }
        this.activeTokens.clear();
    }
    clearAllTokens() {
        const count = this.activeTokens.size;
        this.activeTokens.clear();
        logger_1.logger.info(`Cache limpo completamente - ${count} tokens removidos`);
    }
    listAllTokens() {
        logger_1.logger.info(`=== CACHE DE TOKENS (${this.activeTokens.size} tokens) ===`);
        this.activeTokens.forEach((tokenInfo, token) => {
            logger_1.logger.info(`Token: ${token.substring(0, 20)}... | User: ${tokenInfo.userName} (${tokenInfo.userRole}) | Ativo: ${tokenInfo.isActive}`);
        });
        logger_1.logger.info(`=== FIM CACHE ===`);
    }
}
exports.tokenCacheService = new TokenCacheService();
exports.default = exports.tokenCacheService;
//# sourceMappingURL=TokenCacheService.js.map