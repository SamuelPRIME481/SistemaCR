# Configuração para Acesso em Rede Local

## Problema Resolvido

O erro que você estava enfrentando era causado porque:
1. O navegador estava tentando acessar via HTTPS (`https://192.168.14.143:3000`)
2. O servidor estava configurado apenas para HTTP
3. O servidor não estava aceitando conexões de outros IPs da rede

## Soluções Implementadas

### 1. Configuração do Servidor
- ✅ Servidor configurado para aceitar conexões de qualquer IP (`0.0.0.0`)
- ✅ CORS atualizado para aceitar IPs da rede local
- ✅ Configuração de HOST adicionada ao arquivo `.env`

### 2. Configuração do Frontend (Vite)
- ✅ Vite configurado para usar HTTP (não HTTPS)
- ✅ Servidor de desenvolvimento configurado para aceitar conexões externas

## Como Usar

### Opção 1: Usar o Script Automático
```bash
# Execute o arquivo start-server.bat
start-server.bat
```

### Opção 2: Execução Manual

1. **Construir o frontend:**
```bash
cd frontend
npm run build
cd ..
```

2. **Iniciar o servidor:**
```bash
npm start
```

3. **Acessar o sistema:**
- **Local:** http://localhost:3000
- **Rede:** http://192.168.14.143:3000

## Verificação

Após iniciar o servidor, você verá uma saída similar a:
```
🚀 Servidor rodando na porta 3000
📊 Ambiente: development
🔗 URL Local: http://localhost:3000
🔗 URL Rede: http://192.168.14.143:3000
📚 API: http://192.168.14.143:3000/api
❤️  Health: http://192.168.14.143:3000/health
```

## Troubleshooting

### Se ainda houver problemas:

1. **Verificar firewall:**
   - Certifique-se de que a porta 3000 está liberada no firewall do Windows
   - Verifique se não há antivírus bloqueando a conexão

2. **Verificar IP da rede:**
   - Execute `ipconfig` no cmd para verificar o IP correto da sua máquina
   - Atualize o IP no arquivo `.env` se necessário

3. **Verificar se o servidor está rodando:**
   - Acesse http://192.168.14.143:3000/health
   - Deve retornar um JSON com status "OK"

## Arquivos Modificados

- `src/server.ts` - Configuração do servidor para aceitar conexões externas
- `frontend/vite.config.ts` - Configuração do Vite para HTTP
- `.env` - Adicionada configuração HOST=0.0.0.0
- `start-server.bat` - Script para facilitar a execução

## Notas Importantes

- O sistema agora aceita conexões de qualquer IP da rede local
- Use sempre HTTP (não HTTPS) para acesso local
- O CORS está configurado para aceitar IPs da rede 192.168.x.x
