"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const compression_1 = __importDefault(require("compression"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const path_1 = __importDefault(require("path"));
const database_1 = require("./config/database");
const connection_1 = require("./database/connection");
const errorHandler_1 = require("./middleware/errorHandler");
const StatusUpdateService_1 = require("./services/StatusUpdateService");
const logger_1 = require("./utils/logger");
const auth_1 = __importDefault(require("./routes/auth"));
const users_1 = __importDefault(require("./routes/users"));
const tickets_1 = __importDefault(require("./routes/tickets"));
const categories_1 = __importDefault(require("./routes/categories"));
const system_1 = __importDefault(require("./routes/system"));
const dashboard_1 = __importDefault(require("./routes/dashboard"));
const notifications_1 = __importDefault(require("./routes/notifications"));
const attachments_1 = __importDefault(require("./routes/attachments"));
const categoryAssignments_1 = __importDefault(require("./routes/categoryAssignments"));
const reports_1 = __importDefault(require("./routes/reports"));
const admin_metrics_1 = __importDefault(require("./routes/admin-metrics"));
const app = (0, express_1.default)();
app.use((0, helmet_1.default)({
    crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use((0, cors_1.default)({
    origin: function (origin, callback) {
        if (!origin)
            return callback(null, true);
        if (process.env.NODE_ENV === 'production') {
            const allowedOrigins = ['https://seudominio.com'];
            if (allowedOrigins.includes(origin)) {
                return callback(null, true);
            }
            return callback(new Error('Not allowed by CORS'));
        }
        return callback(null, true);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: [
        'Content-Type',
        'Authorization',
        'X-Requested-With',
        'Accept',
        'Origin',
        'Access-Control-Request-Method',
        'Access-Control-Request-Headers'
    ],
    exposedHeaders: ['Content-Length', 'X-Foo', 'X-Bar'],
    optionsSuccessStatus: 200
}));
app.options('*', (req, res) => {
    res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Accept, Origin');
    res.header('Access-Control-Allow-Credentials', 'true');
    res.sendStatus(200);
});
app.use((0, compression_1.default)());
const globalLimiter = database_1.config.nodeEnv === 'development'
    ? (req, res, next) => next()
    : (0, express_rate_limit_1.default)({
        windowMs: 15 * 60 * 1000,
        max: 200,
        message: {
            error: 'Muitas requisições. Tente novamente em 15 minutos.'
        }
    });
const authLimiter = database_1.config.nodeEnv === 'development'
    ? (0, express_rate_limit_1.default)({
        windowMs: 5 * 60 * 1000,
        max: 50,
        message: {
            error: 'Muitas tentativas de login. Tente novamente em 5 minutos.'
        }
    })
    : (0, express_rate_limit_1.default)({
        windowMs: 15 * 60 * 1000,
        max: 10,
        message: {
            error: 'Muitas tentativas de login. Tente novamente em 15 minutos.'
        }
    });
const uploadLimiter = (0, express_rate_limit_1.default)({
    windowMs: 60 * 1000,
    max: 10,
    message: {
        error: 'Muitos uploads. Aguarde um momento antes de tentar novamente.'
    }
});
app.use(globalLimiter);
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
app.use((req, res, next) => {
    if (req.path.startsWith('/api/')) {
        res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.set('Pragma', 'no-cache');
        res.set('Expires', '0');
    }
    else if (req.path.startsWith('/static/') || req.path.match(/\.(js|css|png|jpg|jpeg|gif|ico|svg)$/)) {
        res.set('Cache-Control', 'public, max-age=31536000, immutable');
    }
    else if (req.path.endsWith('.html')) {
        res.set('Cache-Control', 'public, max-age=3600');
    }
    next();
});
app.use(express_1.default.static('frontend/dist'));
app.use((req, res, next) => {
    const startTime = Date.now();
    const requestId = Math.random().toString(36).substring(7);
    req.requestId = requestId;
    logger_1.logger.apiRequest(req.method, req.path, req.body, req.user);
    const originalSend = res.send;
    res.send = function (data) {
        const responseTime = Date.now() - startTime;
        logger_1.logger.apiResponse(req.method, req.path, res.statusCode, responseTime);
        return originalSend.call(this, data);
    };
    next();
});
app.get('/', (req, res) => {
    res.json({
        message: 'Sistema de Chamados Financeiro',
        version: '1.0.0',
        status: 'OK',
        timestamp: new Date().toISOString(),
        environment: database_1.config.nodeEnv,
        endpoints: {
            api: '/api',
            health: '/health',
            auth: '/api/auth',
            users: '/api/users',
            tickets: '/api/tickets',
            dashboard: '/api/dashboard',
            notifications: '/api/notifications',
            reports: '/api/reports'
        }
    });
});
app.get('/favicon.ico', (req, res) => {
    res.status(204).end();
});
app.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: database_1.config.nodeEnv
    });
});
app.use('/api/auth', authLimiter, auth_1.default);
app.use('/api/users', users_1.default);
app.use('/api/tickets', tickets_1.default);
app.use('/api/categories', categories_1.default);
app.use('/api/system', system_1.default);
app.use('/api/dashboard', dashboard_1.default);
app.use('/api/notifications', notifications_1.default);
app.use('/api/attachments', uploadLimiter, attachments_1.default);
app.use('/api/category-assignments', categoryAssignments_1.default);
app.use('/api/reports', reports_1.default);
app.use('/api/admin-metrics', admin_metrics_1.default);
app.get('/api', (req, res) => {
    res.json({
        message: 'Sistema de Chamados Financeiro API',
        version: '1.0.0',
        endpoints: {
            auth: '/api/auth',
            users: '/api/users',
            tickets: '/api/tickets',
            dashboard: '/api/dashboard',
            reports: '/api/reports'
        },
        documentation: 'https://github.com/seu-repo/documentacao'
    });
});
app.get('*', (req, res) => {
    res.sendFile(path_1.default.join(process.cwd(), 'frontend/dist/index.html'));
});
app.use(errorHandler_1.notFound);
app.use(errorHandler_1.errorHandler);
async function startServer() {
    try {
        console.log('Executando migração do banco de dados...');
        await (0, connection_1.executeSchema)();
        console.log('Migração concluída com sucesso!');
        StatusUpdateService_1.StatusUpdateService.startAutoUpdate();
        const PORT = Number(database_1.config.port);
        const HOST = process.env.HOST || '0.0.0.0';
        app.listen(PORT, HOST, () => {
            console.log(`🚀 Servidor rodando na porta ${PORT}`);
            console.log(`📊 Ambiente: ${database_1.config.nodeEnv}`);
            console.log(`🔗 URL Local: http://localhost:${PORT}`);
            console.log(`🔗 URL Rede: http://${HOST === '0.0.0.0' ? '192.168.14.143' : HOST}:${PORT}`);
            console.log(`📚 API: http://${HOST === '0.0.0.0' ? '192.168.14.143' : HOST}:${PORT}/api`);
            console.log(`❤️  Health: http://${HOST === '0.0.0.0' ? '192.168.14.143' : HOST}:${PORT}/health`);
        });
    }
    catch (error) {
        console.error('Erro ao iniciar servidor:', error);
        process.exit(1);
    }
}
startServer();
process.on('SIGTERM', () => {
    console.log('SIGTERM recebido. Encerrando servidor...');
    process.exit(0);
});
process.on('SIGINT', () => {
    console.log('SIGINT recebido. Encerrando servidor...');
    process.exit(0);
});
exports.default = app;
//# sourceMappingURL=server.js.map