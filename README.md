# Logzz01 — Sistema de Afiliados, Produtores e Fornecedores

Projeto semelhante ao [app.logzz.com.br](https://app.logzz.com.br/) com:
- 🗄️ Banco de dados: **Neon** (PostgreSQL)
- 🌐 Hospedagem: **GitHub Pages** (estático)
- 📦 Código: GitHub — `https://github.com/linkportal/logzz`
- 🌐 URL publicada: `https://linkportal.github.io/logzz/index.html`

---

## 📋 Plano em 4 partes

| Parte | Tarefa | Status |
|-------|--------|--------|
| 01 | Criar página simples no GitHub e publicar (com botão Deploy) | ✅ |
| 02 | Ligar banco de dados no Neon | ⬜ |
| 03 | Criar API na conta Logzz.com.br | ⬜ |
| 04 | Desenvolver o site de vendas (produtores, fornecedores, afiliados) | ⬜ |

---

## 🚀 Parte 01 — Publicar página simples no GitHub Pages

### Passo 1 — Criar o repositório no GitHub

1. Acesse [github.com](https://github.com) e faça login com a conta **linkportal**.
2. Clique em **"New repository"** (ou `+` → **New repository**).
3. Nome do repositório: `logzz`
4. Descrição: Sistema de afiliados, produtores e fornecedores — Logzz clone
5. Escolha **Public** (necessário para GitHub Pages gratuito).
6. **Não** inicialize com README (já temos os arquivos locais).
7. Clique em **Create repository**.

### Passo 2 — Subir os arquivos locais para o GitHub

No terminal, na pasta do projeto:

```cmd
cd "C:\Dados\OneDrive\Codigo\MeuCodigo\Logzz\Logzz01"
git init
git add .
git commit -m "feat: Parte 01 - página simples com botão Deploy e admin"
git branch -M main
git remote add origin https://github.com/linkportal/logzz.git
git push -u origin main
```

### Passo 3 — Ativar o GitHub Pages

1. No repositório `linkportal/logzz`, vá em **Settings** → **Pages** (menu esquerdo).
2. Em **Build and deployment** → **Source**, selecione:
   - **Deploy from a branch**
   - Branch: `main` / pasta: `/ (root)`
3. Clique em **Save**.
4. Aguarde 1–2 minutos. O site estará disponível em:

> 🌐 **https://linkportal.github.io/logzz/index.html**

---

## 🔐 Como criar a chave da API do GitHub (Personal Access Token)

Para que o deploy e as configurações funcionem, você precisa criar um **Personal Access Token (PAT)**:

### 1. Gerar o token

1. Acesse: https://github.com/settings/tokens
2. Clique em **Fine-grained tokens** → **Generate new token**
3. Nome do token: `logzz-deploy`
4. Expiração: escolha (ex: 90 dias ou No expiration)
5. **Repository access**: Apenas `linkportal/logzz`
6. **Permissions** (mínimos necessários):
   - **Contents**: Read and write
   - **Actions**: Read and write
   - **Metadata**: Read-only
7. Clique em **Generate token**
8. **Copie o token** (começa com `ghu_...` ou `github_pat_...`) — você não verá ele novamente

### 2. Salvar como Secret no repositório

1. Acesse: https://github.com/linkportal/logzz/settings/secrets/actions
2. Clique em **New repository secret**
3. Nome: `GITHUB_TOKEN`
4. Valor: cole o token copiado acima
5. Clique em **Add repository secret**

---

## 🖥️ Página Admin (admin.html)

Acesse: **https://linkportal.github.io/logzz/admin.html**

Na página admin você encontra:

| Seção | O que fazer |
|-------|-------------|
| **1. Chave da API do GitHub** | Cole seu PAT (Personal Access Token) |
| **2. Banco de Dados Neon** | Cole a Connection String e nome do banco |
| **3. API Logzz.com.br** | Cole a API Key e URL base da API Logzz |
| **4. Deploy** | Clique em **🚀 Fazer Deploy Agora** para abrir a aba Actions do GitHub |

> ⚠️ Os valores digitados no admin.html não são enviados para nenhum servidor. Você deve copiar cada valor e colar como **Repository Secret** nas configurações do GitHub (Settings → Secrets → Actions).

### Secrets que devem existir no GitHub (Settings → Secrets → Actions):

| Secret | Valor |
|--------|-------|
| `GITHUB_TOKEN` | Seu Personal Access Token do GitHub |
| `NEON_CONNECTION_STRING` | Connection string do Neon (ex: `postgresql://...`) |
| `NEON_DATABASE_NAME` | Nome do banco (ex: `logzz`) |
| `LOGZZ_API_KEY` | API Key gerada em app.logzz.com.br |
| `LOGZZ_API_URL` | URL base da API Logzz (ex: `https://api.logzz.com.br/v1`) |

---

## 🚀 Botão Deploy (GitHub Actions)

O projeto inclui `.github/workflows/deploy.yml` que permite fazer o deploy manualmente pela interface do GitHub.

### Como usar:

1. Acesse: https://github.com/linkportal/logzz/actions
2. Clique em **Deploy Logzz01** (menu esquerdo)
3. Clique em **Run workflow** → selecione branch `main` → **Run workflow**
4. O GitHub fará o deploy automático no GitHub Pages

> O workflow roda automaticamente também a cada `push` na branch `main`.

---

## 🗄️ Parte 02 — Ligar banco de dados no Neon (resumo)

1. Acesse [neon.com](https://neon.com) e crie uma conta grátis.
2. Crie um projeto (ex: `logzz-db`).
3. Crie um banco de dados (ex: `logzz`).
4. Copie a **Connection String**.
5. Salve como secrets no GitHub (ver tabela acima).

### Tabelas iniciais sugeridas (SQL)

```sql
CREATE TABLE usuarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome VARCHAR(200) NOT NULL,
    email VARCHAR(200) UNIQUE NOT NULL,
    senha_hash VARCHAR(255) NOT NULL,
    tipo VARCHAR(50) CHECK (tipo IN ('produtor','fornecedor','afiliado','admin')) NOT NULL,
    criado_em TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE produtos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    produtor_id UUID REFERENCES usuarios(id),
    nome VARCHAR(200) NOT NULL,
    descricao TEXT,
    preco DECIMAL(10,2) NOT NULL,
    estoque INTEGER DEFAULT 0,
    ativo BOOLEAN DEFAULT TRUE,
    criado_em TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE vendas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    produto_id UUID REFERENCES produtos(id),
    afiliado_id UUID REFERENCES usuarios(id),
    valor DECIMAL(10,2) NOT NULL,
    comissao DECIMAL(10,2) DEFAULT 0,
    status VARCHAR(50) DEFAULT 'pendente',
    criado_em TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 🔑 Parte 03 — Criar API na conta Logzz.com.br

> ⚠️ Você precisa acessar sua conta no Logzz.com.br para gerar a API Key.

### Procedimento:

1. Acesse [https://app.logzz.com.br/](https://app.logzz.com.br/).
2. Faça login com sua conta.
3. Vá em **Configurações** → **API** (ou **Integrações** → **API**).
4. Clique em **Criar chave de API** / **Generate API Key**.
5. Copie a **API Key** e o **API Secret** (se houver).
6. Anote a **URL base da API** (exemplo: `https://api.logzz.com.br/v1`).
7. Salve esses valores como secrets no GitHub (ver tabela acima).

> ⚠️ Nunca compartilhe sua senha. Envie apenas a API Key/Token gerada.

---

## 🛠️ Parte 04 — Desenvolver o site de vendas

Nesta parte construiremos:
- Cadastro/Login de produtores, fornecedores e afiliados
- Cadastro de produtos
- Links de afiliado com rastreamento de comissão
- Dashboard de vendas
- Integração com Neon + API Logzz

> Aguardando conclusão das partes 02 e 03 para iniciar o desenvolvimento completo.

---

## 📄 Estrutura do projeto

```
logzz/
├── index.html                  # Página inicial (Parte 01)
├── admin.html                  # Página admin com configurações e deploy (Parte 01)
├── README.md                   # Este arquivo
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Actions para deploy manual (Parte 01)
├── styles.css                  # Estilos (Parte 04)
├── script.js                   # Lógica frontend (Parte 04)
├── db/
│   └── schema.sql              # Schema do Neon (Parte 02)
└── api/                        # Backend/integrações (Parte 03 e 04)
```

---

## ✅ Próximos passos

1. Execute o **Passo 1, 2 e 3** acima para publicar a página simples.
2. Crie seu **Personal Access Token** no GitHub e salve como secret `GITHUB_TOKEN`.
3. Acesse `admin.html`, preencha Neon e API Logzz, e salve cada um como secret no GitHub.
4. Clique em **🚀 Fazer Deploy Agora** para verificar o deploy.
5. Me avise quando estiver no ar.
6. Forneça os dados da API Logzz (Parte 03).
7. Partiremos para o desenvolvimento completo (Parte 04).
