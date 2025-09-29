"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
exports.config = {
    port: process.env.PORT || 3000,
    nodeEnv: process.env.NODE_ENV || 'development',
    database: {
        path: process.env.DB_PATH || './database/chamados.db'
    },
    jwt: {
        secret: process.env.JWT_SECRET || 'sua_chave_secreta_jwt_aqui',
        expiresIn: process.env.JWT_EXPIRES_IN || '24h'
    },
    email: {
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.SMTP_PORT || '587'),
        user: process.env.SMTP_USER || '',
        pass: process.env.SMTP_PASS || '',
        from: process.env.SMTP_FROM || 'Sistema de Chamados <noreply@sistema.com>'
    },
    upload: {
        path: process.env.UPLOAD_PATH || './uploads',
        maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760'),
        allowedTypes: (process.env.ALLOWED_FILE_TYPES || 'pdf,doc,docx,xls,xlsx,jpg,jpeg,png').split(',')
    },
    sla: {
        firstResponseHours: parseInt(process.env.SLA_FIRST_RESPONSE || '4'),
        resolutionHours: parseInt(process.env.SLA_RESOLUTION || '24'),
        reopenDays: parseInt(process.env.REOPEN_DAYS || '7')
    }
};
//# sourceMappingURL=database.js.map