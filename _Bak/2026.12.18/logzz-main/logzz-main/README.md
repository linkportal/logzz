# Logzz01 — Sistema de Afiliados, Produtores e Fornecedores

Projeto semelhante ao [app.logzz.com.br](https://app.logzz.com.br/) com:
- 🗄️ Banco de dados: **Neon** (PostgreSQL)
- 🌐 Frontend: **React 18 + TypeScript + Vite**
- 🎨 Estilização: **Tailwind CSS**
- 🔐 Autenticação: Simulado (localStorage) — pronto para backend real
- 🔗 API Logzz.com.br: chave já configurada
- 🚀 Deploy: **Agente local na porta 3233** + **GitHub Pages**
- 💻 Site local: **http://localhost:3232**

---

## 🌐 URLs

| Ambiente | URL |
|----------|-----|
| Site local (desenvolvimento) | http://localhost:3232 |
| Deploy Agent (interno) | http://127.0.0.1:3233 |
| GitHub Pages (produção) | https://linkportal.github.io/logzz/ |
| Repositório | https://github.com/linkportal/logzz |

---

## 🏗️ Arquitetura

```
┌─────────────────┐      ┌──────────────────┐      ┌─────────────────┐
│   Navegador     │      │   GitHub Pages   │      │    Neon         │
│  (React App)    │◄────►│ (Build estático) │◄────►│ (PostgreSQL)    │
│  Porta 3232     │      │                  │      │                 │
└─────────────────┘      └──────────────────┘      └─────────────────┘
       ▲                           ▲
       │                           │
┌──────▼──────────────────────────▼──────┐
│     Deploy Agent (Node.js)              │
│     Porta 3233 (apenas localhost)       │
│     Recebe /deploy-api do Vite          │
└─────────────────────────────────────────┘
```

---

## 🚀 Como rodar nesta máquina

### Pré-requisitos
- Node.js instalado (versão 18+)
- Git instalado

### Passo 1: Instalar dependências

No terminal, na pasta do projeto:

```cmd
cd "C:\Dados\OneDrive\Codigo\MeuCodigo\Logzz\Logzz01"
npm install
```

### Passo 2: Configurar variáveis de ambiente

```cmd
copy .env.example .env
```

Edite o arquivo `.env` e preencha:
- `VITE_NEON_CONNECTION_STRING` — sua connection string do Neon
- `VITE_LOGZZ_API_KEY` — já está preenchida com sua chave

### Passo 3: Iniciar o site local

```cmd
npm run dev
```

O site estará disponível em: **http://localhost:3232**

### Passo 4: Iniciar o Deploy Agent (para usar o botão Deploy no Admin)

Em outro terminal:

```cmd
npm run deploy:agent
```

Ou use PM2 (recomendado):

```cmd
npm install -g pm2
pm2 start ecosystem.config.cjs
pm2 save
```

O agente roda em **http://127.0.0.1:3233** e é acessível apenas localmente.

---

## 🗄️ Parte 02 — Banco de Dados Neon

### ID da Organização Neon
```
org-raspy-wildflower-24837020
```

### Como criar o banco

1. Acesse https://neon.com e faça login na organização `org-raspy-wildflower-24837020`
2. Clique em **"New Project"** → nome: `logzz-db`
3. Vá em **SQL Editor** e execute o conteúdo de `src/lib/neon.ts` (constante `NEON_SCHEMA`)
4. Copie a **Connection String** e preencha em `.env`:
   ```
   VITE_NEON_CONNECTION_STRING=postgresql://usuario:senha@ep-xxx.aws.neon.tech/dbname?sslmode=require
   ```

### Tabelas criadas pelo schema
- `usuarios` — produtores, fornecedores, afiliados, admin
- `produtos` — catálogo de produtos
- `links_afiliado` — rastreamento de links de afiliado
- `vendas` — registros de vendas
- `comissoes` — comissões pagas a afiliados

---

## 🔑 Parte 03 — API Logzz.com.br

A chave já está configurada em `src/lib/api.ts` e `.env.example`:

```
API Key: 257218|mleurLG8YOYfRolBc8nPcCUbEsNrdEHhL04fqNqX4b03b333
URL Base: https://api.logzz.com.br/v1
```

> ⚠️ **Segurança:** Esta chave foi exposta no chat. Recomendo gerar uma nova em https://app.logzz.com.br → Configurações → API e atualizar o arquivo `src/lib/api.ts` e `.env`.

---

## 🖥️ Parte 04 — Site Completo de Vendas

### Páginas disponíveis

| Página | Caminho | Descrição |
|--------|---------|-----------|
| Dashboard | `/dashboard` | Estatísticas, vendas recentes, ações rápidas |
| Produtos | `/produtos` | Catálogo e cadastro de produtos |
| Afiliados | `/afiliados` | Links de rastreamento e comissões |
| Admin | `/admin` | Configurações e botão Deploy |
| Login | `/login` | Entrar no sistema |
| Cadastro | `/cadastro` | Criar nova conta |

### Usuário de demonstração

| Tipo | E-mail | Senha |
|------|--------|-------|
| Admin | admin@logzz01.com | admin123 |

### Funcionalidades

- ✅ Login/Cadastro com tipos de usuário (admin, produtor, fornecedor, afiliado)
- ✅ Cadastro de produtos com preço, estoque, categoria, comissão
- ✅ Links de afiliado com rastreamento de cliques e vendas
- ✅ Dashboard com estatísticas em tempo real
- ✅ Área admin com configurações (Neon, API Logzz, GitHub Token)
- ✅ Botão Deploy que faz `git add`, `commit` e `push` automaticamente
- ✅ Integração preparada para API Logzz.com.br
- ✅ Schema SQL pronto para Neon

---

## 🔐 Segurança

| Item | Local | Status |
|------|-------|--------|
| GitHub Token | `.deploy-token` (gerado automaticamente) | ⚠️ Não sobe no Git |
| Neon Connection String | `.env` | ⚠️ Não sobe no Git |
| API Key Logzz | `.env` e `src/lib/api.ts` | ⚠️ Gere uma nova chave |
| `.env` | `.gitignore` | ✅ Ignorado pelo Git |

### Gerar novo GitHub Token
1. Acesse https://github.com/settings/tokens
2. Gere um Fine-grained token com escopos `repo` e `workflow`
3. Salve no painel Admin do Logzz ou use no terminal para `git push`

---

## 📦 Deploy para Produção (GitHub Pages)

Após fazer alterações no código:

```cmd
git add .
git commit -m "Sua mensagem"
git push origin main
```

O GitHub Actions detecta o push e faz o build automático para GitHub Pages.

Ou use o botão **🚀 Fazer Deploy Agora** no painel `/admin` (requer o Deploy Agent rodando localmente).

---

## 📄 Estrutura do Projeto

```
logzz/
├── index.html              # Entry point do Vite
├── package.json            # Dependências
├── vite.config.ts          # Config Vite (porta 3232 + proxy /deploy-api)
├── tailwind.config.ts      # Tailwind CSS
├── postcss.config.ts       # PostCSS
├── tsconfig.json           # TypeScript
├── .env.example            # Exemplo de variáveis de ambiente
├── .env                    # Suas variáveis (não sobe no Git)
├── .deploy-token           # Token do deploy agent (não sobe no Git)
├── .gitignore              # Arquivos ignorados
├── ecosystem.config.cjs    # PM2 config
├── scripts/
│   └── deploy-agent.cjs    # Agente local de deploy (porta 3233)
├── src/
│   ├── main.tsx            # Ponto de entrada React
│   ├── App.tsx             # Roteamento principal
│   ├── index.css           # Tailwind directives
│   ├── lib/
│   │   ├── neon.ts         # Configuração e schema do Neon
│   │   └── api.ts          # Integração API Logzz
│   ├── hooks/
│   │   ├── useAuth.ts      # Autenticação
│   │   └── useProdutos.ts  # Produtos
│   ├── components/
│   │   └── Navbar.tsx      # Navegação
│   └── pages/
│       ├── Login.tsx
│       ├── Cadastro.tsx
│       ├── Dashboard.tsx
│       ├── Produtos.tsx
│       ├── Afiliados.tsx
│       └── Admin.tsx       # Configurações + Deploy
├── db/
│   └── schema.sql          # Schema SQL para Neon (backup)
└── README.md               # Este arquivo
```

---

## 🔧 Comandos úteis

```cmd
# Instalar dependências
npm install

# Rodar em desenvolvimento (porta 3232)
npm run dev

# Build para produção
npm run build

# Iniciar deploy agent
npm run deploy:agent

# Iniciar com PM2 (ambos: site + agent)
pm2 start ecosystem.config.cjs

# Ver status PM2
pm2 list

# Ver logs
pm2 logs
```

---

## ✅ Próximos passos recomendados

1. Rode `npm install` e `npm run dev` para testar localmente
2. Crie o banco no Neon usando o schema em `src/lib/neon.ts`
3. Preencha a Connection String no `.env`
4. Gere uma nova API Key do Logzz se desejar
5. Teste o sistema: cadastre-se, crie produtos, gere links, simule vendas
6. Use o botão Deploy no admin para publicar alterações
