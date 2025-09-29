interface ActiveToken {
    userId: number;
    userRole: string;
    userName: string;
    userEmail: string;
    lastSeen: Date;
    isActive: boolean;
}
declare class TokenCacheService {
    private activeTokens;
    private invalidatedTokens;
    private cleanupInterval;
    constructor();
    addActiveToken(token: string, userInfo: {
        userId: number;
        userRole: string;
        userName: string;
        userEmail: string;
    }): void;
    isTokenActive(token: string): boolean;
    invalidateToken(token: string): void;
    isTokenInvalidated(token: string): boolean;
    getUserByToken(token: string): ActiveToken | null;
    removeToken(token: string): void;
    removeUserTokens(userId: number): void;
    getOnlineUsers(): ActiveToken[];
    getOnlineUsersByRole(role: string): ActiveToken[];
    getOnlineStats(): {
        total: number;
        byRole: Record<string, number>;
        users: ActiveToken[];
    };
    private cleanupInactiveTokens;
    getCacheStats(): {
        totalTokens: number;
        activeTokens: number;
        memoryUsage: number;
    };
    destroy(): void;
    clearAllTokens(): void;
    listAllTokens(): void;
}
export declare const tokenCacheService: TokenCacheService;
export default tokenCacheService;
//# sourceMappingURL=TokenCacheService.d.ts.map