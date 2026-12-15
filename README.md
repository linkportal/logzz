# Logzz01 — Sistema de Afiliados, Produtores e Fornecedores

Projeto semelhante ao [app.logzz.com.br](https://app.logzz.com.br/) com:
- 🗄️ Banco de dados: **Neon** (PostgreSQL)
- 🌐 Hospedagem: **GitHub Pages** (estático)
- 📦 Código: GitHub — `https://github.com/linkportal/logzz`
- 🌐 URL publicada: `https://linkportal.github.io/logzz/index.html`
- 🔗 API Logzz: `257218|mleurLG8YOYfRolBc8nPcCUbEsNrdEHhL04fqNqX4b03b333`

---

## 📋 Plano em 4 partes — STATUS

| Parte | Tarefa | Status |
|-------|--------|--------|
| 01 | Página simples + admin + botão Deploy no GitHub Pages | ✅ Concluída |
| 02 | Banco de dados Neon — schema pronto, aguardando conexão | 🔄 Em andamento |
| 03 | API Logzz.com.br — chave já configurada no código | ✅ Concluída |
| 04 | Site completo de vendas (produtores, fornecedores, afiliados, dashboard) | ✅ Concluído |

---

## 🌐 URLs do Sistema

| Página | URL |
|--------|-----|
| Site principal | https://linkportal.github.io/logzz/index.html |
| Área Admin (configurações) | https://linkportal.github.io/logzz/admin.html |
| Login | https://linkportal.github.io/logzz/login.html |
| Cadastro | https://linkportal.github.io/logzz/cadastro.html |
| Dashboard | https://linkportal.github.io/logzz/dashboard.html |
| Produtos | https://linkportal.github.io/logzz/produtos.html |
| Afiliados | https://linkportal.github.io/logzz/afiliados.html |
| Repositório | https://github.com/linkportal/logzz |

---

## 🗄️ Parte 02 — Banco de Dados Neon

### ID da Organização Neon
```
org-raspy-wildflower-24837020
```

### Como criar o banco no Neon

1. Acesse https://neon.com e faça login na sua organização `org-raspy-wildflower-24837020`
2. Clique em **"New Project"**
3. Nome do projeto: `logzz-db`
4. Após criar, vá em **SQL Editor**
5. Copie e cole todo o conteúdo do arquivo `db/schema.sql` e execute
6. Copie a **Connection String** (exemplo: `postgresql://user:pass@ep-xxx.aws.neon.tech/dbname?sslmode=require`)

### Arquivo de Schema
O arquivo `db/schema.sql` contém todas as tabelas:
- `usuarios` — produtores, fornecedores, afiliados, admin
- `produtos` — catálogo de produtos
- `links_afiliado` — rastreamento de links de afiliado
- `vendas` — registros de vendas
- `comissoes` — comissões pagas a afiliados

### Conectar ao sistema

No arquivo `js/config.js`, preencha:
```javascript
neon: {
    connectionString: 'postgresql://SUA_CONNECTION_STRING_AQUI',
    databaseName: 'logzz',
    sslmode: 'require'
}
```

> ⚠️ **Nota de segurança:** GitHub Pages é estático (apenas HTML/JS). Para conectar diretamente ao Neon, você precisa de um pequeno backend (Node.js/Python) que faça a ponte entre o frontend e o banco. O sistema funciona em modo demo com `localStorage` enquanto o backend não estiver configurado.

---

## 🔑 Parte 03 — API Logzz.com.br

### Chave já configurada

A API Key foi adicionada ao arquivo `js/config.js`:

```
API Key: 257218|mleurLG8YOYfRolBc8nPcCUbEsNrdEHhL04fqNqX4b03b333
URL Base: https://api.logzz.com.br/v1
```

### Como usar

O arquivo `js/api.js` contém a classe `LogzzAPI` com métodos para:
- `listarProdutos()` — listar produtos da Logzz
- `obterProduto(id)` — obter produto por ID
- `criarProduto(produto)` — criar produto na Logzz
- `atualizarProduto(id, produto)` — atualizar produto
- `obterComissoes(afiliadoId)` — obter comissões de um afiliado

> ⚠️ **Segurança:** Esta chave foi compartilhada no chat. Recomendo que você gere uma nova chave em https://app.logzz.com.br → Configurações → API e atualize o arquivo `js/config.js`.

---

## 🛠️ Parte 04 — Site Completo de Vendas

### Funcionalidades implementadas

| Módulo | Funcionalidades |
|--------|-----------------|
| **Autenticação** | Login, cadastro, logout, sessão persistente |
| **Usuários** | Admin, Produtor, Fornecedor, Afiliado |
| **Produtos** | Cadastro, listagem, estoque, categoria, comissão |
| **Afiliados** | Links de rastreamento, cliques, vendas, comissões |
| **Dashboard** | Estatísticas, vendas recentes, links, produtos |
| **Vendas** | Registro de vendas, comissões automáticas, status |

### Usuários de demonstração

| Tipo | E-mail | Senha |
|------|--------|-------|
| Admin | admin@logzz01.com | admin123 |

### Fluxo do sistema

1. **Usuário se cadastra** como Afiliado, Produtor ou Fornecedor
2. **Produtor cadastra produtos** com preço, estoque e % de comissão
3. **Afiliado gera link** de rastreamento para cada produto
4. **Cliente acessa o link** e compra o produto
5. **Venda é registrada** com comissão automática para o afiliado
6. **Dashboard mostra** estatísticas e relatórios

---

## 📄 Estrutura do Projeto

```
logzz/
├── index.html                  # Página inicial (landing page)
├── login.html                  # Página de login
├── cadastro.html               # Página de cadastro
├── dashboard.html              # Dashboard do usuário
├── produtos.html               # Catálogo e cadastro de produtos
├── afiliados.html              # Gestão de afiliados
├── cadastro-produto.html       # Cadastro individual de produto
├── admin.html                  # Área admin (configurações + deploy)
├── README.md                   # Este arquivo
├── db/
│   └── schema.sql              # SQL para Neon
├── css/
│   └── style.css               # Estilos
└── js/
    ├── config.js               # Configurações (API Logzz, Neon)
    ├── api.js                  # Integração API Logzz + Neon
    ├── auth.js                 # Autenticação
    └── main.js                 # Lógica principal da aplicação
```

---

## 🚀 Como publicar atualizações

Após fazer alterações no código:

```cmd
cd "C:\Dados\OneDrive\Codigo\MeuCodigo\Logzz\Logzz01"
git add .
git commit -m "Sua mensagem"
git push origin main
```

O GitHub Actions fará o deploy automático. Ou acesse:
https://github.com/linkportal/logzz/actions → **Run workflow**

---

## 🔐 Segurança

1. **API Key Logzz:** já está em `js/config.js`. Considere gerar uma nova em https://app.logzz.com.br
2. **Connection String Neon:** não está no código (por segurança). Preencha em `js/config.js` ou use backend
3. **Token GitHub:** não armazene no código. Use GitHub Secrets

---

## ✅ Próximos passos recomendados

1. Acesse o Neon e crie o banco usando `db/schema.sql`
2. Preencha a Connection String em `js/config.js`
3. (Opcional) Implante um backend simples para conectar ao Neon
4. Gere uma nova API Key do Logzz se desejar
5. Teste o sistema: cadastre-se, crie produtos, gere links, simule vendas
