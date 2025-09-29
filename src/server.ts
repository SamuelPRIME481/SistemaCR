import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { config } from './config/database';
import { executeSchema } from './database/connection';
import { errorHandler, notFound } from './middleware/errorHandler';
import { StatusUpdateService } from './services/StatusUpdateService';
import { logger } from './utils/logger';

// Importar rotas
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import ticketRoutes from './routes/tickets';
import categoryRoutes from './routes/categories';
import systemRoutes from './routes/system';
import dashboardRoutes from './routes/dashboard';
import notificationRoutes from './routes/notifications';
import attachmentRoutes from './routes/attachments';
import categoryAssignmentRoutes from './routes/categoryAssignments';
import reportRoutes from './routes/reports';
import adminMetricsRoutes from './routes/admin-metrics';

const app = express();

// Middleware de segurança
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Configuração de CORS simples e funcional
app.use(cors({
  origin: true, // Permitir todas as origens em desenvolvimento
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
  optionsSuccessStatus: 200
}));

// Log de debug para CORS
app.use((req, res, next) => {
  console.log('CORS Debug:', {
    origin: req.headers.origin,
    method: req.method,
    url: req.url,
    userAgent: req.headers['user-agent']
  });
  next();
});

// Middleware para tratar requisições OPTIONS (preflight)
app.options('*', (req, res) => {
  res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Accept, Origin');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.sendStatus(200);
});

// Middleware de compressão
app.use(compression());

// Rate limiting global (desabilitado em desenvolvimento)
const globalLimiter = config.nodeEnv === 'development' 
  ? (req: any, res: any, next: any) => next() // Desabilita rate limiting em desenvolvimento
  : rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutos
      max: 200, // máximo 200 requests por IP por janela
      message: {
        error: 'Muitas requisições. Tente novamente em 15 minutos.'
      }
    });

// Rate limiting para autenticação (mais permissivo em desenvolvimento)
const authLimiter = config.nodeEnv === 'development'
  ? rateLimit({
      windowMs: 5 * 60 * 1000, // 5 minutos
      max: 50, // máximo 50 tentativas de login por IP em desenvolvimento
      message: {
        error: 'Muitas tentativas de login. Tente novamente em 5 minutos.'
      }
    })
  : rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutos
      max: 10, // máximo 10 tentativas de login por IP em produção
      message: {
        error: 'Muitas tentativas de login. Tente novamente em 15 minutos.'
      }
    });

// Rate limiting para uploads
const uploadLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 10, // máximo 10 uploads por minuto
  message: {
    error: 'Muitos uploads. Aguarde um momento antes de tentar novamente.'
  }
});

// Aplicar rate limiting global
app.use(globalLimiter);

// Middleware para parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Middleware de cache headers
app.use((req, res, next) => {
  // Headers para APIs (não cachear)
  if (req.path.startsWith('/api/')) {
    res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');
  }
  // Headers para arquivos estáticos (cachear por 1 ano)
  else if (req.path.startsWith('/static/') || req.path.match(/\.(js|css|png|jpg|jpeg|gif|ico|svg)$/)) {
    res.set('Cache-Control', 'public, max-age=31536000, immutable');
  }
  // Headers para HTML (cachear por 1 hora)
  else if (req.path.endsWith('.html')) {
    res.set('Cache-Control', 'public, max-age=3600');
  }
  next();
});

// Servir arquivos estáticos do frontend
app.use(express.static('frontend/dist'));

// Middleware de logging
app.use((req, res, next) => {
  const startTime = Date.now();
  const requestId = Math.random().toString(36).substring(7);
  
  // Adicionar requestId ao req para uso em outros middlewares
  (req as any).requestId = requestId;
  
  logger.apiRequest(req.method, req.path, req.body, req.user);
  
  // Interceptar resposta para logar status e tempo
  const originalSend = res.send;
  res.send = function(data) {
    const responseTime = Date.now() - startTime;
    logger.apiResponse(req.method, req.path, res.statusCode, responseTime);
    return originalSend.call(this, data);
  };
  
  next();
});

// Rota raiz
app.get('/', (req, res) => {
  res.json({
    message: 'Sistema de Chamados Financeiro',
    version: '1.0.0',
    status: 'OK',
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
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


// Rota para favicon (evita erro 404)
app.get('/favicon.ico', (req, res) => {
  res.status(204).end();
});

// Rotas de saúde
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.nodeEnv
  });
});

// Rotas da API com rate limiting específico
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/system', systemRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/attachments', uploadLimiter, attachmentRoutes);
app.use('/api/category-assignments', categoryAssignmentRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/admin-metrics', adminMetricsRoutes);

// Rota de documentação básica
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

// Rota catch-all para servir o frontend (deve vir antes dos middlewares de erro)
app.get('*', (req, res) => {
  res.sendFile(path.join(process.cwd(), 'frontend/dist/index.html'));
});

// Middleware de tratamento de erros
app.use(notFound);
app.use(errorHandler);

// Função para inicializar o servidor
async function startServer() {
  try {
    // Executar migração do banco de dados
    console.log('Executando migração do banco de dados...');
    await executeSchema();
    console.log('Migração concluída com sucesso!');

    // Iniciar serviço de atualização automática de status
    StatusUpdateService.startAutoUpdate();

    // Iniciar servidor
    const PORT = Number(config.port);
    const HOST = process.env.HOST || '0.0.0.0';
    app.listen(PORT, HOST, () => {
      console.log(`🚀 Servidor rodando na porta ${PORT}`);
      console.log(`📊 Ambiente: ${config.nodeEnv}`);
      console.log(`🔗 URL Local: http://localhost:${PORT}`);
      console.log(`🔗 URL Rede: http://${HOST === '0.0.0.0' ? '192.168.14.143' : HOST}:${PORT}`);
      console.log(`📚 API: http://${HOST === '0.0.0.0' ? '192.168.14.143' : HOST}:${PORT}/api`);
      console.log(`❤️  Health: http://${HOST === '0.0.0.0' ? '192.168.14.143' : HOST}:${PORT}/health`);
    });
  } catch (error) {
    console.error('Erro ao iniciar servidor:', error);
    process.exit(1);
  }
}

// Inicializar servidor
startServer();

// Tratamento de sinais para encerramento graceful
process.on('SIGTERM', () => {
  console.log('SIGTERM recebido. Encerrando servidor...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT recebido. Encerrando servidor...');
  process.exit(0);
});

export default app;
