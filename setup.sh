#!/bin/bash

echo "🚀 Configurando Site de Anúncios..."
echo ""

# Verificar se .env.local existe
if [ ! -f ".env.local" ]; then
    echo "📝 Criando .env.local a partir do .env.example..."
    cp .env.example .env.local
    echo "⚠️  Por favor, edite o arquivo .env.local com suas configurações!"
    echo "   - DATABASE_URL: Configure seu banco PostgreSQL (Neon)"
    echo "   - ADMIN_SESSION_SECRET: Use uma chave secreta forte"
    echo ""
fi

# Instalar dependências
echo "📦 Instalando dependências..."
bun install

# Gerar Prisma client
echo "🔧 Gerando Prisma client..."
bun run db:generate

# Push schema para o banco (se DATABASE_URL estiver configurada)
if grep -q "DATABASE_URL=" .env.local && ! grep -q "ep-xxx.neon.tech" .env.local; then
    echo "🗄️  Aplicando schema no banco de dados..."
    bun run db:push
    
    echo "🌱 Populando banco com dados iniciais..."
    curl -X POST http://localhost:3000/api/seed 2>/dev/null || echo "⚠️  Execute 'npm run dev' primeiro e depois acesse http://localhost:3000/api/seed"
else
    echo "⚠️  Configure DATABASE_URL em .env.local e depois execute:"
    echo "   bun run db:push"
    echo "   curl -X POST http://localhost:3000/api/seed"
fi

echo ""
echo "✅ Setup concluído!"
echo ""
echo "🎯 Próximos passos:"
echo "1. Configure .env.local com suas credenciais"
echo "2. Execute 'bun run dev'"
echo "3. Acesse http://localhost:3000"
echo "4. Painel admin: http://localhost:3000/admin/login"
echo "   - Login: admin@exemplo.com"
echo "   - Senha: admin123"
echo ""
echo "📚 Para deploy na Vercel:"
echo "1. Configure as variáveis de ambiente no dashboard Vercel"
echo "2. Execute 'vercel --prod'"
echo ""