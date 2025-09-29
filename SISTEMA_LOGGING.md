# Sistema de Logging Detalhado

## 📋 Visão Geral

O sistema foi equipado com um sistema de logging robusto e detalhado para facilitar o debug e correção de problemas. Os logs são organizados por contexto e nível, permitindo uma análise eficiente de problemas.

## 🔧 Backend - Sistema de Logging

### Localização dos Logs
- **Diretório**: `logs/`
- **Formato**: `YYYY-MM-DD.log` (um arquivo por dia)
- **Formato dos logs**: JSON estruturado

### Funcionalidades do Logger Backend

#### Níveis de Log
- **DEBUG**: Informações detalhadas (apenas em desenvolvimento)
- **INFO**: Informações gerais
- **WARN**: Avisos
- **ERROR**: Erros
- **SUCCESS**: Operações bem-sucedidas

#### Contextos Específicos
- **AUTH**: Autenticação e autorização
- **API**: Requisições e respostas da API
- **DATABASE**: Operações no banco de dados
- **BUSINESS**: Lógica de negócio
- **SYSTEM**: Sistema geral

#### Métodos Especializados
```typescript
// Logs de API
logger.apiRequest(method, url, body, user);
logger.apiResponse(method, url, status, responseTime);

// Logs de autenticação
logger.authEvent(event, user, details);

// Logs de banco de dados
logger.databaseOperation(operation, table, data, error);

// Logs de lógica de negócio
logger.businessLogic(operation, context, data, result);
```

### Exemplo de Log Backend
```json
{
  "timestamp": "2025-01-27T10:30:45.123Z",
  "level": "info",
  "message": "API Request: POST /auth/login",
  "context": "API",
  "data": {
    "method": "POST",
    "url": "/auth/login",
    "body": "{\"email\":\"user@example.com\"}",
    "user": null
  },
  "pid": 12345,
  "memory": {
    "rss": 45678912,
    "heapTotal": 20971520,
    "heapUsed": 15728640
  },
  "uptime": 3600.5
}
```

## 🎨 Frontend - Sistema de Logging

### Funcionalidades do Logger Frontend

#### Níveis de Log
- **DEBUG**: Informações detalhadas (apenas em desenvolvimento)
- **INFO**: Informações gerais
- **WARN**: Avisos
- **ERROR**: Erros

#### Contextos Específicos
- **FRONTEND**: Sistema geral do frontend
- **API**: Requisições e respostas da API
- **AUTH**: Autenticação
- **USER**: Ações do usuário
- **COMPONENT**: Ciclo de vida dos componentes
- **BUSINESS**: Lógica de negócio

#### Métodos Especializados
```typescript
// Logs de API
logger.apiRequest(method, url, data);
logger.apiResponse(method, url, status, responseTime, data);

// Logs de autenticação
logger.authEvent(event, details);

// Logs de ações do usuário
logger.userAction(action, details);

// Logs de componentes
logger.componentLifecycle(component, lifecycle, details);
```

### Visualizador de Logs

#### Acesso
- **Desenvolvimento**: Botão de bug (🐛) no header
- **Produção**: Disponível via console (`window.logger`)

#### Funcionalidades
- **Filtros**: Por nível de log e termo de busca
- **Auto-scroll**: Atualização automática em tempo real
- **Download**: Exportar logs em JSON
- **Limpeza**: Limpar logs da memória
- **Busca**: Pesquisar por mensagem, contexto ou dados

#### Controles
- **Filtro por nível**: Debug, Info, Warn, Error
- **Busca**: Texto livre em mensagens e dados
- **Auto-scroll**: Ativar/desativar rolagem automática
- **Download**: Baixar logs em arquivo JSON
- **Limpar**: Remover todos os logs da memória

## 🔍 Como Usar para Debug

### 1. Identificar Problemas de Autenticação
```bash
# Buscar nos logs do backend
grep "AUTH" logs/2025-01-27.log | grep "ERROR"

# Exemplo de busca específica
grep "Token inválido" logs/2025-01-27.log
```

### 2. Analisar Problemas de API
```bash
# Buscar requisições com erro
grep "API Response.*[4-5][0-9][0-9]" logs/2025-01-27.log

# Buscar por endpoint específico
grep "POST /auth/login" logs/2025-01-27.log
```

### 3. Verificar Performance
```bash
# Buscar respostas lentas (>1000ms)
grep "responseTime.*[1-9][0-9][0-9][0-9]" logs/2025-01-27.log
```

### 4. Debug no Frontend
```javascript
// No console do navegador
logger.getLogs() // Ver todos os logs
logger.getLogs().filter(log => log.level === 3) // Apenas erros
logger.downloadLogs() // Baixar logs
```

## 📊 Estrutura dos Logs

### Backend
```json
{
  "timestamp": "ISO 8601",
  "level": "string",
  "message": "string",
  "context": "string",
  "data": "object",
  "stack": "string (apenas para erros)",
  "pid": "number",
  "memory": "object",
  "uptime": "number"
}
```

### Frontend
```json
{
  "timestamp": "ISO 8601",
  "level": "number (0-3)",
  "message": "string",
  "context": "string",
  "data": "object",
  "stack": "string (apenas para erros)",
  "url": "string",
  "userAgent": "string",
  "userId": "number (opcional)"
}
```

## 🚀 Benefícios

### Para Desenvolvimento
- **Debug rápido**: Identificar problemas em tempo real
- **Rastreamento de fluxo**: Seguir o caminho de uma requisição
- **Performance**: Identificar gargalos
- **Contexto completo**: Informações detalhadas sobre cada operação

### Para Produção
- **Monitoramento**: Acompanhar saúde do sistema
- **Auditoria**: Rastrear ações dos usuários
- **Troubleshooting**: Resolver problemas rapidamente
- **Análise**: Entender padrões de uso

## 🔧 Configuração

### Backend
```typescript
// Em src/utils/logger.ts
// Logs de debug apenas em desenvolvimento
static debug(message: string, data?: any, context?: string) {
  if (process.env.NODE_ENV === 'development') {
    this.writeLog('debug', message, data, context);
  }
}
```

### Frontend
```typescript
// Em frontend/src/utils/logger.ts
// Nível de log configurável
private static logLevel: LogLevel = process.env.NODE_ENV === 'development' 
  ? LogLevel.DEBUG 
  : LogLevel.INFO;
```

## 📝 Exemplos de Uso

### Log de Erro com Stack Trace
```typescript
try {
  // operação que pode falhar
} catch (error) {
  logger.error('Falha na operação', {
    operation: 'createTicket',
    userId: user.id,
    error: error.message
  }, 'BUSINESS');
}
```

### Log de Performance
```typescript
const startTime = Date.now();
// operação
const responseTime = Date.now() - startTime;
logger.info('Operação concluída', {
  operation: 'fetchTickets',
  responseTime: `${responseTime}ms`,
  recordCount: tickets.length
}, 'API');
```

### Log de Autenticação
```typescript
logger.authEvent('login_success', {
  userId: user.id,
  email: user.email,
  ip: req.ip,
  userAgent: req.get('User-Agent')
}, 'AUTH');
```

## 🎯 Próximos Passos

1. **Monitoramento em tempo real**: Implementar dashboard de logs
2. **Alertas**: Configurar notificações para erros críticos
3. **Métricas**: Coletar estatísticas de performance
4. **Retenção**: Implementar política de retenção de logs
5. **Análise**: Ferramentas de análise de logs (ELK Stack)

---

**Nota**: Este sistema de logging foi projetado para ser eficiente e não impactar a performance do sistema. Em produção, considere implementar rotação de logs e monitoramento centralizado.
