export declare class Logger {
    private static logDir;
    private static ensureLogDir;
    private static writeLog;
    private static getColor;
    static info(message: string, data?: any, context?: string): void;
    static warn(message: string, data?: any, context?: string): void;
    static error(message: string, data?: any, context?: string): void;
    static debug(message: string, data?: any, context?: string): void;
    static success(message: string, data?: any, context?: string): void;
    static apiRequest(method: string, url: string, body?: any, user?: any): void;
    static apiResponse(method: string, url: string, status: number, responseTime: number): void;
    static authEvent(event: string, user?: any, details?: any): void;
    static databaseOperation(operation: string, table: string, data?: any, error?: any): void;
    static businessLogic(operation: string, context: string, data?: any, result?: any): void;
}
export declare const logger: typeof Logger;
//# sourceMappingURL=logger.d.ts.map