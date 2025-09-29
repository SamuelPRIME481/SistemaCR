# Exemplos de Uso da API

Este documento contém exemplos práticos de como usar a API do Sistema de Chamados Financeiro.

## 🔐 Autenticação

### 1. Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "seu_email@empresa.com",
    "password": "sua_senha"
  }'
```

**Resposta:**
```json
{
  "message": "Login realizado com sucesso",
  "data": {
    "user": {
      "id": 1,
      "name": "Seu Nome",
      "email": "seu_email@empresa.com",
      "role": "admin",
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 2. Registrar Usuário
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "João Silva",
    "email": "joao@empresa.com",
    "password": "senha123",
    "role": "user"
  }'
```

## 👥 Gerenciamento de Usuários (Admin)

### 1. Listar Usuários
```bash
curl -X GET "http://localhost:3000/api/users?page=1&limit=10" \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

### 2. Criar Usuário
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Maria Santos",
    "email": "maria@empresa.com",
    "password": "senha123",
    "role": "attendant"
  }'
```

### 3. Atualizar Usuário
```bash
curl -X PUT http://localhost:3000/api/users/2 \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Maria Santos Silva",
    "isActive": true
  }'
```

## 🎫 Gerenciamento de Chamados

### 1. Criar Chamado
```bash
curl -X POST http://localhost:3000/api/tickets \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -H "Content-Type: application/json" \
  -d '{
    "category": "payment_doubt",
    "subject": "Dúvida sobre pagamento de salário",
    "description": "Gostaria de saber quando será creditado o pagamento do mês de janeiro.",
    "priority": "medium"
  }'
```

### 2. Listar Chamados
```bash
curl -X GET "http://localhost:3000/api/tickets?page=1&limit=10&status=open" \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

### 3. Obter Chamado por ID
```bash
curl -X GET http://localhost:3000/api/tickets/1 \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

### 4. Atualizar Status do Chamado
```bash
curl -X PUT http://localhost:3000/api/tickets/1 \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "in_progress",
    "priority": "high"
  }'
```

### 5. Atribuir Chamado
```bash
curl -X POST http://localhost:3000/api/tickets/1/assign \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -H "Content-Type: application/json" \
  -d '{
    "attendantId": 2
  }'
```

### 6. Adicionar Mensagem ao Chamado
```bash
curl -X POST http://localhost:3000/api/tickets/1/messages \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Olá! Vou verificar sua solicitação e retornar em breve."
  }'
```

### 7. Fechar Chamado
```bash
curl -X POST http://localhost:3000/api/tickets/1/close \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

### 8. Reabrir Chamado
```bash
curl -X POST http://localhost:3000/api/tickets/1/reopen \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

## 📊 Dashboard e Relatórios (Admin)

### 1. Estatísticas Gerais
```bash
curl -X GET http://localhost:3000/api/dashboard/stats \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

### 2. Chamados por Período
```bash
curl -X GET "http://localhost:3000/api/dashboard/tickets/period?period=30" \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

### 3. Performance dos Atendentes
```bash
curl -X GET "http://localhost:3000/api/dashboard/attendants/performance?period=30" \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

### 4. Relatório de SLA
```bash
curl -X GET http://localhost:3000/api/dashboard/sla/report \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

### 5. Violações de SLA
```bash
curl -X GET http://localhost:3000/api/tickets/sla/violations \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

## 🔔 Notificações

### 1. Listar Notificações
```bash
curl -X GET "http://localhost:3000/api/dashboard/notifications?page=1&limit=20" \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

### 2. Marcar Notificação como Lida
```bash
curl -X POST http://localhost:3000/api/dashboard/notifications/1/read \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

### 3. Marcar Todas como Lidas
```bash
curl -X POST http://localhost:3000/api/dashboard/notifications/read-all \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

## 📝 Categorias de Chamados

- `payment_doubt` - Dúvida sobre Pagamento
- `reimbursement` - Reembolso
- `invoice` - Nota Fiscal
- `advance` - Adiantamento
- `other` - Outros

## 🚦 Status dos Chamados

- `open` - Aberto
- `in_progress` - Em Atendimento
- `pending_user` - Pendente Usuário
- `pending_third_party` - Pendente Terceiros
- `resolved` - Resolvido
- `closed` - Fechado

## ⚡ Prioridades

- `low` - Baixa
- `medium` - Média
- `high` - Alta
- `urgent` - Urgente

## 🔑 Perfis de Usuário

- `user` - Usuário Final
- `attendant` - Atendente
- `admin` - Administrador

## 📋 Códigos de Status HTTP

- `200` - Sucesso
- `201` - Criado com sucesso
- `400` - Dados inválidos
- `401` - Não autenticado
- `403` - Acesso negado
- `404` - Não encontrado
- `409` - Conflito (ex: email já existe)
- `429` - Muitas requisições (rate limit)
- `500` - Erro interno do servidor

## 🛠️ Exemplo Completo com JavaScript

```javascript
const API_BASE = 'http://localhost:3000/api';

class ChamadosAPI {
  constructor(token) {
    this.token = token;
  }

  async request(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.token}`,
        ...options.headers
      },
      ...options
    };

    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Erro na requisição');
    }

    return data;
  }

  // Autenticação
  async login(email, password) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  }

  // Chamados
  async criarChamado(dados) {
    return this.request('/tickets', {
      method: 'POST',
      body: JSON.stringify(dados)
    });
  }

  async listarChamados(filtros = {}) {
    const params = new URLSearchParams(filtros);
    return this.request(`/tickets?${params}`);
  }

  async obterChamado(id) {
    return this.request(`/tickets/${id}`);
  }

  async atualizarChamado(id, dados) {
    return this.request(`/tickets/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dados)
    });
  }

  async adicionarMensagem(id, mensagem) {
    return this.request(`/tickets/${id}/messages`, {
      method: 'POST',
      body: JSON.stringify({ message: mensagem })
    });
  }
}

// Exemplo de uso
async function exemplo() {
  try {
    const api = new ChamadosAPI();
    
    // Fazer login
    const login = await api.login('seu_email@empresa.com', 'sua_senha');
    api.token = login.data.token;
    
    // Criar chamado
    const chamado = await api.criarChamado({
      category: 'payment_doubt',
      subject: 'Dúvida sobre pagamento',
      description: 'Gostaria de saber sobre o status do meu pagamento.',
      priority: 'medium'
    });
    
    console.log('Chamado criado:', chamado.data);
    
    // Listar chamados
    const chamados = await api.listarChamados({ status: 'open' });
    console.log('Chamados abertos:', chamados.data);
    
  } catch (error) {
    console.error('Erro:', error.message);
  }
}

exemplo();
```

## 🧪 Testando com Postman

1. Importe a coleção do Postman (se disponível)
2. Configure as variáveis de ambiente:
   - `base_url`: `http://localhost:3000/api`
   - `token`: (obtido após login)
3. Execute as requisições na ordem correta

## 📱 Testando com Insomnia

1. Crie um novo workspace
2. Configure a base URL: `http://localhost:3000/api`
3. Adicione o header `Authorization: Bearer {{token}}`
4. Importe as requisições da API

## 🔍 Debugging

Para debugar problemas:

1. Verifique os logs do servidor
2. Use o endpoint `/health` para verificar se o servidor está funcionando
3. Verifique se o token JWT está válido
4. Confirme se o usuário tem as permissões necessárias
5. Verifique se os dados enviados estão no formato correto
