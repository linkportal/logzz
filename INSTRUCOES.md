# 📋 INSTRUÇÕES — Logzz01 (Padrão Motos02)

Siga estes passos em ordem. Não pule nenhum.

---

## 🎯 O que você vai ter no final

| Item | Endereço |
|------|----------|
| Site Local | http://localhost:3232 |
| Site na Rede | http://192.168.15.10:3232 |
| Deploy Agent | http://127.0.0.1:3233 |
| Backup Service | http://127.0.0.1:3234 |
| GitHub Pages | https://linkportal.github.io/logzz/ |

---

## ✅ PASSO 1 — Instalar o Node.js (se não tiver)

1. Acesse https://nodejs.org/
2. Baixe e instale a versão **LTS** (recomendada)
3. Após instalar, abra o terminal e digite:
   ```cmd
   node --version
   npm --version
   ```
   Se aparecer versões, está funcionando.

---

## ✅ PASSO 2 — Abrir o terminal na pasta do projeto

No Windows, abra o **Prompt de Comando** ou **PowerShell** e digite:

```cmd
cd "C:\Dados\OneDrive\Codigo\MeuCodigo\Logzz\Logzz01"
```

---

## ✅ PASSO 3 — Instalar as dependências

No terminal, digite:

```cmd
npm install
```

Aguarde terminar. Isso vai baixar todas as bibliotecas necessárias.

---

## ✅ PASSO 4 — Criar o banco de dados no Neon

### 4.1 Criar conta/projeto no Neon

1. Acesse https://neon.com
2. Faça login com sua conta
3. Verifique se está na organização: **org-raspy-wildflower-24837020**
4. Clique em **"New Project"**
5. Nome do projeto: `logzz-db`
6. Aguarde criar

### 4.2 Executar o SQL no Neon

1. No painel do Neon, clique em **SQL Editor** (menu esquerdo)
2. Copie TODO o conteúdo do arquivo `src/lib/neon.ts` (constante `NEON_SCHEMA`)
3. Cole no SQL Editor e clique em **Run**

Isso cria todas as tabelas: usuarios, produtos, links_afiliado, vendas, comissoes.

### 4.3 Pegar a Connection String

1. No Neon Console, clique em **Connection string** (ou **Details**)
2. Copie a string que começa com `postgresql://`
3. Exemplo: `postgresql://usuario:senha@ep-xxx.aws.neon.tech/dbname?sslmode=require`

---

## ✅ PASSO 5 — Configurar as variáveis de ambiente

1. Na pasta do projeto, existe o arquivo `.env.example`
2. Faça uma cópia e renomeie para `.env` (ou edite o `.env` que já está lá)
3. Preencha com seus dados:

```env
# Neon - Banco de Dados
VITE_NEON_CONNECTION_STRING=postgresql://SEU_USUARIO:SUA_SENHA@ep-xxx.aws.neon.tech/dbname?sslmode=require
VITE_NEON_DATABASE_NAME="logzz"
VITE_NEON_SSLMODE="require"
VITE_NEON_ORG_ID="org-raspy-wildflower-24837020"
VITE_NEON_API_KEY="SUA_CHAVE_API_NEON"

# API Logzz.com.br
VITE_LOGZZ_API_KEY="SUA_CHAVE_API_LOGZZ"
VITE_LOGZZ_API_URL="https://api.logzz.com.br/v1"

# Deploy Agent (local)
VITE_DEPLOY_AGENT_URL="http://127.0.0.1:3233"
```

> ⚠️ O arquivo `.env` NÃO sobe para o GitHub (está no .gitignore). Fica só no seu computador.

---

## ✅ PASSO 6 — Rodar o site localmente

No terminal, na pasta do projeto:

```cmd
npm run dev
```

O site vai ficar disponível em:
- **Local:** http://localhost:3232
- **Rede:** http://192.168.15.10:3232

Abra o Chrome e acesse um desses endereços.

---

## ✅ PASSO 7 — Configurar as chaves no sistema

1. Acesse o site: http://localhost:3232
2. Faça login (usuário: admin@logzz01.com, senha: admin123 — ou clique em "Acesso Direto")
3. Clique no menu lateral em **Configurações**
4. Preencha as 4 sub-abas:

### Sub-aba "Dados da Empresa"
- Nome da Empresa: Logzz01 (ou seu nome)
- CNPJ, E-mail, Telefone, Endereço, Website

### Sub-aba "API Logzz"
- **API Key:** cole sua chave da API Logzz
- **URL Base:** `https://api.logzz.com.br/v1`
- Clique em **Salvar API Logzz**

### Sub-aba "Banco Neon"
- **Connection String:** cole a Connection String do Neon (passo 4.3)
- **Nome do Banco:** logzz
- **ID da Organização:** org-raspy-wildflower-24837020
- **API Key do Neon:** cole sua chave da API Neon
- Clique em **Salvar Configuração Neon**

### Sub-aba "GitHub Token"
- **Personal Access Token:** cole seu token do GitHub
- Clique em **Salvar Token GitHub**

---

## ✅ PASSO 8 — Testar o sistema

1. Vá em **Produtos** → cadastre um produto
2. Vá em **Vendas** → registre uma venda
3. Vá em **Afiliados** → gere um link de afiliado
4. Os dados agora ficam salvos no **Neon** (banco real)

---

## ✅ PASSO 9 — Iniciar Deploy Agent e Backup (opcional)

Para usar os botões **Deploy** e **Backup** do admin:

Em outro terminal:

```cmd
cd "C:\Dados\OneDrive\Codigo\MeuCodigo\Logzz\Logzz01"
npm run deploy:agent
```

Ou com PM2 (inicia tudo junto):

```cmd
npm install -g pm2
pm2 start ecosystem.config.cjs
pm2 save
```

Portas usadas:
- **3232** — Site
- **3233** — Deploy Agent
- **3234** — Backup Service

---

## ✅ PASSO 10 — Publicar no GitHub Pages

Após fazer alterações no código:

```cmd
git add .
git commit -m "Sua mensagem"
git push origin main
```

O GitHub Actions detecta o push e publica automaticamente em:
https://linkportal.github.io/logzz/

Ou use o botão **🚀 Fazer Deploy Agora** no painel Admin (requer o Deploy Agent rodando).

---

## 🔐 Suas Chaves

| Serviço | Onde usar no Admin |
|---------|-------------------|
| Logzz API | Configurações → API Logzz |
| Neon API | Configurações → Banco Neon |
| Neon Org ID | Configurações → Banco Neon |
| GitHub Token | Configurações → GitHub Token |

> As chaves específicas você já recebeu por mensagem separada. Cole cada uma no campo correspondente no painel Admin do sistema.

---

## 🐛 Problemas Comuns

| Problema | Solução |
|----------|---------|
| `npm install` falha | Verifique se o Node.js está instalado corretamente |
| Site não abre | Verifique se rodou `npm run dev` e se a porta 3232 está livre |
| Erro ao conectar Neon | Verifique se a Connection String está correta no `.env` e no Admin |
| Deploy falha | Verifique se o GitHub Token está salvo no Admin e se o Deploy Agent está rodando |
| Tabelas não aparecem no Neon | Execute o SQL do `src/lib/neon.ts` no Neon SQL Editor |

---

## 📁 Estrutura dos arquivos importantes

```
logzz/
├── index.html              # Entry point do Vite
├── vite.config.ts          # Config (porta 3232, proxy 3233/3234)
├── package.json            # Dependências
├── ecosystem.config.cjs    # PM2 (site + deploy-agent + backup)
├── .env                    # Suas chaves (LOCAL - não sobe no Git)
├── .env.example            # Exemplo de variáveis
├── .gitignore              # Arquivos ignorados pelo Git
├── src/
│   ├── main.tsx            # Ponto de entrada React
│   ├── App.tsx             # Roteamento
│   ├── lib/
│   │   ├── neon.ts         # Configuração e schema do Neon
│   │   └── api.ts          # Integração API Logzz
│   ├── pages/
│   │   ├── Login.tsx
│   │   ├── Cadastro.tsx
│   │   ├── Dashboard.tsx   # Menu lateral + todas as seções
│   │   ├── Produtos.tsx
│   │   ├── Afiliados.tsx
│   │   └── Admin.tsx       # Config + Deploy + Backup
│   └── components/
│       └── Navbar.tsx
├── scripts/
│   ├── deploy-agent.cjs    # Deploy na porta 3233
│   └── backup.cjs          # Backup na porta 3234 (local + GitHub)
└── README.md
```

---

## ✅ Checklist Final

- [ ] Node.js instalado
- [ ] `npm install` executado
- [ ] Projeto criado no Neon (org-raspy-wildflower-24837020)
- [ ] SQL executado no Neon SQL Editor
- [ ] Connection String preenchida no `.env`
- [ ] Chaves salvas no Admin do sistema
- [ ] Site rodando em http://localhost:3232
- [ ] Dados salvando no Neon (não só no navegador)

---

Se travar em algum passo, me avise e eu te ajudo!
