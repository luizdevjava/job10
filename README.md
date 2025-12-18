# Site de Anúncios com Painel Administrativo

Projeto Next.js 15 com TypeScript, PostgreSQL e Prisma ORM para gerenciamento de anúncios.

## 🚀 Stack Tecnológica

- **Framework**: Next.js 15 (App Router)
- **Linguagem**: TypeScript
- **Banco de Dados**: PostgreSQL (Neon)
- **ORM**: Prisma
- **Estilização**: Tailwind CSS + shadcn/ui
- **Autenticação**: Cookies HTTP-only com bcryptjs
- **Deploy**: Vercel

## 📋 Funcionalidades

### Site Público
- Lista de anúncios ativos
- Filtros por cidade e busca
- Ordenação: destaques primeiro, mais recentes depois
- Design responsivo (mobile-first)

### Painel Administrativo
- Login seguro com senha criptografada
- CRUD completo de anúncios
- Sistema de destaques
- Classificação por estrelas (0-5)
- Ativar/desativar anúncios
- Filtros avançados

## 🛠️ Instalação e Configuração

### 1. Clonar o Projeto
```bash
git clone <repositorio>
cd site-anuncios
```

### 2. Instalar Dependências
```bash
npm install
```

### 3. Configurar Variáveis de Ambiente
Copie o arquivo `.env.example` para `.env.local`:
```bash
cp .env.example .env.local
```

Configure as variáveis:
```env
# Database (obrigatório)
DATABASE_URL="postgresql://user:pass@ep-xxx.neon.tech/dbname?sslmode=require"

# Admin Session
ADMIN_SESSION_SECRET="sua-chave-secreta-aqui"
```

### 4. Configurar Banco de Dados

#### Opção A: Usar Prisma Push (recomendado)
```bash
npx prisma generate
npx prisma db push
```

#### Opção B: Criar Tabelas Manualmente (SQL)
Execute este SQL no seu banco Neon:
```sql
CREATE TABLE "Admin" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Admin_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Admin_email_key" ON "Admin"("email");

CREATE TABLE "Cidade" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,

    CONSTRAINT "Cidade_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Cidade_nome_key" ON "Cidade"("nome");

CREATE TABLE "Anuncio" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "cidade" TEXT NOT NULL,
    "destaque" BOOLEAN NOT NULL DEFAULT false,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "estrelas" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Anuncio_pkey" PRIMARY KEY ("id")
);
```

### 5. Popular Banco com Dados Iniciais
```bash
curl -X POST http://localhost:3000/api/seed
```

Isso criará:
- Admin: `admin@exemplo.com` / senha: `admin123`
- 10 cidades brasileiras
- 3 anúncios de exemplo

### 6. Executar em Desenvolvimento
```bash
npm run dev
```

Acesse:
- Site público: `http://localhost:3000`
- Painel admin: `http://localhost:3000/admin/login`

## 🚀 Deploy na Vercel

### 1. Preparar para Deploy
```bash
npm run build
```

### 2. Configurar Variáveis na Vercel
No dashboard da Vercel, adicione as variáveis de ambiente:
- `DATABASE_URL` (obrigatório)
- `ADMIN_SESSION_SECRET` (obrigatório)

### 3. Deploy
```bash
vercel --prod
```

### ⚠️ Solução de Problemas Comuns

#### Erro de Build
- Verifique se `DATABASE_URL` está configurada corretamente
- Confirme que as tabelas existem no banco Neon
- O projeto já está configurado sem `output: "standalone"`

#### Warning Edge Runtime
Este warning é normal e não afeta o funcionamento:
```
A Node.js API is used (setImmediate at line: 11) which is not supported in Edge Runtime.
```
O Prisma Client funciona normalmente no Node.js runtime da Vercel.

## 📁 Estrutura do Projeto

```
src/
├── app/
│   ├── api/
│   │   ├── admin/
│   │   │   ├── auth/
│   │   │   │   ├── login/route.ts
│   │   │   │   ├── logout/route.ts
│   │   │   │   └── me/route.ts
│   │   │   └── anuncios/
│   │   │       ├── route.ts
│   │   │       └── [id]/route.ts
│   │   ├── anuncios/route.ts
│   │   ├── cidades/route.ts
│   │   └── seed/route.ts
│   ├── admin/
│   │   ├── login/page.tsx
│   │   └── anuncios/page.tsx
│   ├── page.tsx
│   ├── layout.tsx
│   └── middleware.ts
├── components/
│   ├── ui/ (shadcn/ui)
│   └── AnunciosList.tsx
└── lib/
    ├── db.ts
    └── utils.ts

prisma/
└── schema.prisma
```

## 🔐 Segurança

- Senhas criptografadas com bcryptjs
- Sessões com cookies HTTP-only
- Middleware protegendo rotas admin
- Validação de dados com Zod
- Sem exposição de variáveis sensíveis no client

## 🎯 Boas Práticas

- Singleton pattern para Prisma Client
- Server Components para leitura de dados
- Client Components apenas para interatividade
- Tratamento de erros centralizado
- Design responsivo mobile-first

## 🐛 Solução de Problemas

### Erro de Build no Vercel
1. Verifique se `DATABASE_URL` está configurada
2. Confirme que as tabelas existem no banco
3. Não use `output: "standalone"` no next.config.ts

### Problemas com Prisma
1. Execute `npx prisma generate`
2. Verifique a conexão com o banco
3. Não use migrate automático em produção

### Acesso Admin
1. Use `/admin/login` para acessar
2. Login padrão: `admin@exemplo.com` / `admin123`
3. Middleware redireciona automaticamente se não autenticado

## 📄 Licença

MIT License