// ============================================
// Logzz01 - API Integration (Logzz + Neon)
// ============================================

const LogzzAPI = {
    // Chamada genérica para a API Logzz
    async request(endpoint, method = 'GET', body = null) {
        const url = `${CONFIG.logzz.apiUrl}${endpoint}`;
        const options = {
            method,
            headers: getLogzzHeaders(),
        };
        if (body) {
            options.body = JSON.stringify(body);
        }

        try {
            const response = await fetch(url, options);
            if (!response.ok) {
                throw new Error(`API Logzz error: ${response.status} ${response.statusText}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Erro na API Logzz:', error);
            throw error;
        }
    },

    // Listar produtos da Logzz
    async listarProdutos() {
        try {
            return await this.request('/produtos');
        } catch (e) {
            console.warn('Usando dados locais (API Logzz indisponível)', e);
            return this.getProdutosLocais();
        }
    },

    // Obter produto por ID
    async obterProduto(id) {
        try {
            return await this.request(`/produtos/${id}`);
        } catch (e) {
            throw e;
        }
    },

    // Criar produto na Logzz
    async criarProduto(produto) {
        return await this.request('/produtos', 'POST', produto);
    },

    // Atualizar produto na Logzz
    async atualizarProduto(id, produto) {
        return await this.request(`/produtos/${id}`, 'PUT', produto);
    },

    // Obter comissões do afiliado
    async obterComissoes(afiliadoId) {
        try {
            return await this.request(`/afiliados/${afiliadoId}/comissoes`);
        } catch (e) {
            return this.getComissoesLocais(afiliadoId);
        }
    },

    // ============================================
    // Dados locais (fallback quando API Logzz offline)
    // ============================================

    getProdutosLocais() {
        const produtos = JSON.parse(localStorage.getItem(`${CONFIG.app.localStoragePrefix}produtos`) || '[]');
        return produtos;
    },

    salvarProdutosLocais(produtos) {
        localStorage.setItem(`${CONFIG.app.localStoragePrefix}produtos`, JSON.stringify(produtos));
    },

    getComissoesLocais(afiliadoId) {
        const vendas = JSON.parse(localStorage.getItem(`${CONFIG.app.localStoragePrefix}vendas`) || '[]');
        return vendas.filter(v => v.afiliadoId === afiliadoId);
    },

    // ============================================
    // Neon Database (requer backend para conexão direta)
    // ============================================

    // Esta função é um placeholder - em produção você precisa de um backend
    // para conectar diretamente ao Neon (por segurança, não expoe a connection string no frontend)
    async neonQuery(sql, params = []) {
        console.warn('Neon requer backend para conexão segura. Use um proxy ou serverless function.');
        // Exemplo de como seria com um backend seu:
        // const response = await fetch('https://seu-backend.com/query', {
        //     method: 'POST',
        //     headers: { 'Content-Type': 'application/json' },
        //     body: JSON.stringify({ sql, params })
        // });
        // return await response.json();
        
        // Por enquanto, usa localStorage
        return { success: true, message: 'Neon configurado via backend', data: [] };
    }
};

// ============================================
// Neon Schema Export (para você copiar no Neon SQL Editor)
// ============================================
const NEON_SCHEMA = `
-- Rode este SQL no Neon SQL Editor
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS usuarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome VARCHAR(200) NOT NULL,
    email VARCHAR(200) UNIQUE NOT NULL,
    senha_hash VARCHAR(255) NOT NULL,
    tipo VARCHAR(50) NOT NULL CHECK (tipo IN ('produtor','fornecedor','afiliado','admin')),
    cpf_cnpj VARCHAR(20),
    telefone VARCHAR(20),
    cidade VARCHAR(100),
    estado VARCHAR(2),
    ativo BOOLEAN DEFAULT TRUE,
    criado_em TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS produtos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    produtor_id UUID REFERENCES usuarios(id),
    fornecedor_id UUID REFERENCES usuarios(id),
    nome VARCHAR(200) NOT NULL,
    descricao TEXT,
    preco DECIMAL(10,2) DEFAULT 0,
    estoque INTEGER DEFAULT 0,
    categoria VARCHAR(100),
    imagem_url VARCHAR(500),
    ativo BOOLEAN DEFAULT TRUE,
    comissao_percentual DECIMAL(5,2) DEFAULT 10,
    criado_em TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS links_afiliado (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    afiliado_id UUID REFERENCES usuarios(id),
    produto_id UUID REFERENCES produtos(id),
    codigo_rastreamento VARCHAR(100) UNIQUE NOT NULL,
    cliques INTEGER DEFAULT 0,
    vendas INTEGER DEFAULT 0,
    comissao_total DECIMAL(10,2) DEFAULT 0,
    ativo BOOLEAN DEFAULT TRUE,
    criado_em TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS vendas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    produto_id UUID REFERENCES produtos(id),
    afiliado_id UUID REFERENCES usuarios(id),
    cliente_nome VARCHAR(200),
    cliente_email VARCHAR(200),
    valor DECIMAL(10,2) DEFAULT 0,
    comissao_valor DECIMAL(10,2) DEFAULT 0,
    status VARCHAR(50) DEFAULT 'pendente',
    metodo_pagamento VARCHAR(50),
    transacao_id VARCHAR(200),
    criado_em TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS comissoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    afiliado_id UUID REFERENCES usuarios(id),
    venda_id UUID REFERENCES vendas(id),
    valor DECIMAL(10,2) DEFAULT 0,
    status VARCHAR(50) DEFAULT 'pendente',
    data_pagamento TIMESTAMPTZ,
    criado_em TIMESTAMPTZ DEFAULT NOW()
);
`;

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { LogzzAPI, NEON_SCHEMA, CONFIG };
}