// ============================================
// Logzz01 - Configuração Neon (Banco de Dados)
// ============================================

// ⚠️ IMPORTANTE: Nunca exponha a Connection String do Neon diretamente no frontend.
// Esta configuração é para referência. Em produção, use um backend (Node.js/Python)
// ou Supabase Edge Functions para fazer a ponte entre o frontend e o Neon.

export interface NeonConfig {
  connectionString: string;
  databaseName: string;
  sslmode: string;
}

export const NEON_CONFIG: NeonConfig = {
  connectionString: '', // Preencha no painel Admin ou via .env
  databaseName: 'logzz',
  sslmode: 'require',
};

// Schema SQL para criar no Neon SQL Editor
export const NEON_SCHEMA = `
-- Habilitar extensão UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabela de usuários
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

-- Tabela de produtos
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

-- Tabela de links de afiliado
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

-- Tabela de vendas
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

-- Tabela de comissões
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

export default NEON_CONFIG;
