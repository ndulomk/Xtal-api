# Documentação Técnica - API LiveForever

## Visão Geral
API LiveForever é uma API RESTful robusta desenvolvida com TypeScript, Fastify e PostgreSQL, seguindo princípios de arquitetura limpa (Clean Architecture) e padrões de design orientados a domínio.

## Características Principais

### 🏗️ **Arquitetura**
- **Padrão de Camadas**: Repository → Service → Controller → Routes
- **Type Safety**: TypeScript estrito com zero tipos `any`
- **Result Pattern**: Sistema unificado de tratamento de erros
- **Modularidade**: Estrutura baseada em módulos independentes

### 🔒 **Segurança**
- Autenticação JWT com sessões gerenciadas
- RBAC (Role-Based Access Control) com permissões granulares
- Rate Limiting configurável
- CORS e Helmet para proteção HTTP
- Validação de entrada com Zod

### 🗄️ **Banco de Dados**
- PostgreSQL com UUID v7 para chaves primárias
- Drizzle ORM para queries type-safe
- Sistema de migrações automatizadas
- Soft delete com status `inativo`

### ⚡ **Performance**
- Cache Redis distribuído
- Conexões WebSocket em tempo real
- Sistema de filas com BullMQ
- Logging estruturado com Pino

## Estrutura do Projeto

```
src/
├── modules/                    # Módulos da aplicação
│   ├── users/                 # Módulo de usuários
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── types/
│   ├── roles/                 # Módulo de roles/permissões
│   └── activity-log/          # Módulo de logs de atividade
├── config/                    # Configurações
├── db/                       # Migrações e schema
├── middleware/               # Middlewares
├── utils/                    # Utilitários
└── server.ts                 # Ponto de entrada
```

## Tecnologias Utilizadas

### Dependências Principais
- **Runtime**: Node.js (ES2022+), Bun (opcional)
- **Framework**: Fastify 4.x
- **Banco de Dados**: PostgreSQL, Drizzle ORM
- **Cache**: Redis, ioredis
- **Autenticação**: JWT, bcrypt, Google OAuth
- **Validação**: Zod
- **Logging**: Pino, Winston
- **Testes**: Jest, Vitest, Supertest
- **Fila de Tarefas**: BullMQ

### Dependências de Desenvolvimento
- **TypeScript**: 5.9+
- **ESLint & Prettier**: Padronização de código
- **Drizzle Kit**: Ferramentas de migração
- **Tsx**: Executor TypeScript

## Configuração do Ambiente

### Variáveis de Ambiente (.env)
```env
# Servidor
NODE_ENV=development
PORT=3000
HOST=0.0.0.0
LOG_LEVEL=info

# Banco de Dados
DATABASE_URL=postgresql://user:pass@localhost:5432/dbname

# Segurança
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
CORS_ORIGIN=http://localhost:3000,http://localhost:5173

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
```

## Scripts Disponíveis

### Desenvolvimento
```bash
# Modo desenvolvimento com hot-reload
npm run dev

# Build do projeto
npm run build

# Executar produção
npm start
```

### Qualidade de Código
```bash
# Lint e correções
npm run lint
npm run lint:fix

# Formatação
npm run format

# Testes
npm run test              # Executar testes
npm run test:watch        # Watch mode
npm run test:coverage     # Relatório de cobertura
```

### Banco de Dados
```bash
# Gerar migrações
npm run db:generate

# Aplicar migrações
npm run db:migrate

# Reverter migração
npm run migrate:down

# Interface visual (Drizzle Studio)
npm run db:studio
```

### Scaffolding
```bash
# Gerar novo módulo
npm run g:module <nome-do-modulo-plural>
# Exemplo: npm run g:module products
```

## Padrões de Desenvolvimento

### 1. **Estrutura de Módulos**
Cada módulo deve seguir a estrutura padronizada:
- **Schema**: Definição Zod com validação
- **Types**: Tipos TypeScript (DbRow, Response, Inputs)
- **Model**: Funções de mapeamento e classes
- **Repository**: Camada de acesso a dados
- **Service**: Lógica de negócio com Result Pattern
- **Controller**: Manipulação de requests/responses
- **Routes**: Definição de rotas Fastify

### 2. **Padrão de Tipos**
```typescript
// Snake_case para banco de dados
type TEntityDbRow = {
  id: string;
  created_at: Date;
  updated_at: Date;
};

// CamelCase para API
type TEntityResponse = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
};

// Inputs com validação Zod
type TCreateEntityInput = z.infer<typeof createEntitySchema>;
type TUpdateEntityInput = z.infer<typeof updateEntitySchema>;
```

### 3. **Result Pattern**
Todos os serviços retornam `Result<T, AppError>`:
```typescript
const result = await service.create(data);
if (result.success) {
  // result.value contém os dados
} else {
  // result.error contém o erro formatado
}
```

### 4. **Tratamento de Erros**
Sistema unificado de erros com categorias:
- `VALIDATION_ERROR` (422)
- `NOT_FOUND` (404)
- `UNAUTHORIZED` (401)
- `FORBIDDEN` (403)
- `CONFLICT` (409)
- `DATABASE_ERROR` (500)
- `EXTERNAL_SERVICE_ERROR` (502)

## API Endpoints

### Autenticação (`/api/v1/auth`)
- `POST /register` - Registro de usuário
- `POST /login` - Login tradicional
- `POST /login/google` - Login com Google OAuth
- `POST /logout` - Logout (invalida sessão)
- `GET /me` - Perfil do usuário autenticado

### Usuários (`/api/v1/users`)
- `POST /` - Criar usuário (RBAC: `users:create`)
- `GET /` - Listar usuários (RBAC: `users:read`)
- `GET /:id` - Buscar usuário por ID (RBAC: `users:read`)
- `PUT /:id` - Atualizar usuário (RBAC: `users:update`)
- `DELETE /:id` - Excluir usuário (soft delete) (RBAC: `users:delete`)

### Roles (`/api/v1/roles`)
- `POST /` - Criar role (RBAC: `roles:create`)
- `GET /` - Listar roles (RBAC: `roles:read`)
- `GET /:id` - Buscar role por ID (RBAC: `roles:read`)
- `GET /:id/permissions` - Listar permissões da role (RBAC: `roles:read`)
- `PUT /:id` - Atualizar role (RBAC: `roles:update`)
- `DELETE /:id` - Excluir role (RBAC: `roles:delete`)

### Logs de Atividade (`/api/v1/logs`)
- `GET /` - Listar logs (RBAC: `activity-log:read`)
- `GET /stats` - Estatísticas de atividades (RBAC: `activity-log:read`)
- `GET /:id` - Buscar log por ID (RBAC: `activity-log:read`)
- `GET /user/:userId` - Logs por usuário (RBAC: `activity-log:read`)
- `GET /session/:sessionId` - Logs por sessão (RBAC: `activity-log:read`)
- `GET /entity/:entityType/:entityId` - Logs por entidade (RBAC: `activity-log:read`)

### WebSocket (`/ws`)
- Conexão em tempo real para notificações
- Requer autenticação via token JWT
- Sistema Pub/Sub com Redis

## Sistema de Permissões (RBAC)

### Permissões Disponíveis
```typescript
// Usuários
users:create    // Criar usuários
users:read      // Visualizar usuários
users:update    // Editar usuários
users:delete    // Excluir usuários

// Roles
roles:create    // Criar roles
roles:read      // Visualizar roles
roles:update    // Editar roles
roles:delete    // Excluir roles

// Logs
activity-log:read  // Visualizar logs de atividade

// Sistema
admin  // Acesso total (super admin)
```

### Configuração de Roles
Cada role possui um array de permissões:
```json
{
  "nome": "Administrador",
  "descricao": "Acesso completo ao sistema",
  "permissions": [
    { "key": "users:create", "name": "Criar Usuários", "allowed": true },
    { "key": "users:read", "name": "Ver Usuários", "allowed": true }
  ]
}
```

## Cache Strategy

### Chaves de Cache
- Entidades individuais: `{entity}:{id}`
- Listas paginadas: `{entity}s:list:{page}:{limit}:{filters}`
- Estatísticas: `{entity}s:stats:{params}`

### Invalidação Automática
```typescript
// Ao criar/atualizar/excluir
await cache.invalidate("usuario", id);
await cache.deletePattern("usuarios:list:*");
```

## Logging e Monitoramento

### Níveis de Log
- `error`: Erros críticos
- `warn`: Avisos importantes
- `info`: Informações gerais
- `debug`: Debugging (desenvolvimento)
- `trace`: Traces detalhados

### Estrutura de Logs
```json
{
  "level": "info",
  "time": "2024-01-15T10:30:00.000Z",
  "msg": "Request started",
  "method": "GET",
  "url": "/api/v1/users",
  "ip": "127.0.0.1",
  "userAgent": "Mozilla/5.0",
  "userId": "uuid-here"
}
```

## Deploy e Produção

### Build para Produção
```bash
# Compilar TypeScript
npm run build

# Verificar variáveis de ambiente
node -r dotenv/config dist/server.js

# Executar com PM2 (recomendado)
pm2 start dist/server.js --name "api-liveforever"
```

### Configuração de Produção
1. **PostgreSQL**: Configure connection pooling
2. **Redis**: Use Redis Cluster para alta disponibilidade
3. **SSL/TLS**: Configure certificados para HTTPS
4. **Load Balancer**: Use Nginx ou cloud load balancer
5. **Monitoring**: Integre com New Relic, Datadog ou similar

### Health Checks
- `GET /api/v1/health` - Status da API
- Verificação automática de conexões (DB, Redis)

## Boas Práticas Recomendadas

### 1. **Criação de Novos Módulos**
```bash
npm run g:module products
```

### 2. **Versionamento de API**
- Prefixo: `/api/v1/`
- Mantenha backward compatibility
- Use version headers quando necessário

### 3. **Testes**
- Testes unitários para serviços
- Testes de integração para rotas
- Mocks para dependências externas

### 4. **Documentação**
- Mantenha schemas Zod atualizados
- Documente novos endpoints
- Atualize esta documentação

## Troubleshooting

### Problemas Comuns

1. **Conexão com Banco de Dados**
   ```bash
   # Verificar variáveis DATABASE_URL
   # Testar conexão: npm run db:migrate
   ```

2. **Erros de Autenticação**
   - Verificar `JWT_SECRET` (mínimo 32 caracteres)
   - Validar tempo de expiração do token

3. **Problemas de Cache**
   - Verificar conexão Redis
   - Limpar cache: `redis-cli FLUSHDB`

4. **WebSocket não conecta**
   - Verificar autenticação
   - Checar subscription no Redis Pub/Sub

### Logs de Diagnóstico
```bash
# Nível debug para troubleshooting
LOG_LEVEL=debug npm run dev

# Logs detalhados do Redis
REDIS_DEBUG=true npm run dev
```

## Contribuição

### Guidelines
1. Siga a estrutura de módulos padrão
2. Use TypeScript strict mode
3. Implemente testes para novas funcionalidades
4. Documente alterações na API
5. Mantenha cobertura de testes acima de 80%

### Code Review Checklist
- [ ] Type safety (sem `any`)
- [ ] Validação Zod implementada
- [ ] Tratamento de erros com Result Pattern
- [ ] Cache strategy adequada
- [ ] RBAC permissions definidas
- [ ] Logging apropriado
- [ ] Testes unitários/integração

---

**Versão**: 1.0.0  