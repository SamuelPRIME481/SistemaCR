"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = exports.Logger = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
class Logger {
    static ensureLogDir() {
        if (!fs_1.default.existsSync(this.logDir)) {
            fs_1.default.mkdirSync(this.logDir, { recursive: true });
        }
    }
    static writeLog(level, message, data, context) {
        this.ensureLogDir();
        const timestamp = new Date().toISOString();
        const logEntry = {
            timestamp,
            level,
            message,
            context: context || 'SYSTEM',
            data: data || null,
            stack: level === 'error' && data instanceof Error ? data.stack : undefined,
            pid: process.pid,
            memory: process.memoryUsage(),
            uptime: process.uptime()
        };
        const logFile = path_1.default.join(this.logDir, `${new Date().toISOString().split('T')[0]}.log`);
        const logLine = JSON.stringify(logEntry) + '\n';
        fs_1.default.appendFileSync(logFile, logLine);
        const color = this.getColor(level);
        const reset = '\x1b[0m';
        console.log(`${color}[${timestamp}] ${level.toUpperCase()}: ${message}${reset}`);
        if (data && level === 'error') {
            console.error('Data:', data);
            if (data instanceof Error) {
                console.error('Stack:', data.stack);
            }
        }
    }
    static getColor(level) {
        const colors = {
            info: '\x1b[36m',
            warn: '\x1b[33m',
            error: '\x1b[31m',
            debug: '\x1b[35m',
            success: '\x1b[32m'
        };
        return colors[level] || '\x1b[0m';
    }
    static info(message, data, context) {
        this.writeLog('info', message, data, context);
    }
    static warn(message, data, context) {
        this.writeLog('warn', message, data, context);
    }
    static error(message, data, context) {
        this.writeLog('error', message, data, context);
    }
    static debug(message, data, context) {
        if (process.env.NODE_ENV === 'development') {
            this.writeLog('debug', message, data, context);
        }
    }
    static success(message, data, context) {
        this.writeLog('success', message, data, context);
    }
    static apiRequest(method, url, body, user) {
        this.info(`API Request: ${method} ${url}`, {
            method,
            url,
            body: body ? JSON.stringify(body) : null,
            user: user ? { id: user.id, role: user.role } : null
        }, 'API');
    }
    static apiResponse(method, url, status, responseTime) {
        const level = status >= 400 ? 'error' : status >= 300 ? 'warn' : 'info';
        this[level](`API Response: ${method} ${url} - ${status}`, {
            method,
            url,
            status,
            responseTime: `${responseTime}ms`
        }, 'API');
    }
    static authEvent(event, user, details) {
        this.info(`Auth Event: ${event}`, {
            event,
            user: user ? { id: user.id, email: user.email, role: user.role } : null,
            details
        }, 'AUTH');
    }
    static databaseOperation(operation, table, data, error) {
        if (error) {
            this.error(`Database Error: ${operation} on ${table}`, {
                operation,
                table,
                error: error.message,
                stack: error.stack
            }, 'DATABASE');
        }
        else {
            this.debug(`Database Operation: ${operation} on ${table}`, {
                operation,
                table,
                data: data ? JSON.stringify(data) : null
            }, 'DATABASE');
        }
    }
    static businessLogic(operation, context, data, result) {
        this.info(`Business Logic: ${operation}`, {
            operation,
            context,
            input: data,
            result
        }, 'BUSINESS');
    }
}
exports.Logger = Logger;
Logger.logDir = path_1.default.join(process.cwd(), 'logs');
exports.logger = Logger;
//# sourceMappingURL=logger.js.map