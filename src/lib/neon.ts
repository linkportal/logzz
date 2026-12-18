// ============================================
// Logzz01 - Configuração Neon (igual ao padrão Supabase do Motos02)
// ============================================

// ⚠️ Preencha com seus dados do Neon Console
// Acesse: https://neon.com → Seu projeto → Connection string
// ID da Organização: org-raspy-wildflower-24837020

export const NEON_CONFIG = {
  // Connection String do Neon (obrigatório para conectar ao banco)
  connectionString: import.meta.env.VITE_NEON_CONNECTION_STRING || '',

  // Nome do banco de dados
  databaseName: import.meta.env.VITE_NEON_DATABASE_NAME || 'logzz',

  // Modo SSL (obrigatório no Neon)
  sslmode: import.meta.env.VITE_NEON_SSLMODE || 'require',

  // ID da organização Neon
  orgId: import.meta.env.VITE_NEON_ORG_ID || 'org-raspy-wildflower-24837020',

  // API Key do Neon (para operações via API)
  apiKey: import.meta.env.VITE_NEON_API_KEY || '',
};

// ============================================
// Schema SQL para criar no Neon SQL Editor
// Copie e cole este SQL no: Neon Console → Seu projeto → SQL Editor
// ============================================
export const NEON_SCHEMA = `
-- Habilitar extensão UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabela de usuários
CREATE TABLE IF NOT EXISTS usuarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome VARCHAR(200) NOT NULL,
    email VARCHAR(200) UNIQUE NOT NULL,
    senha_hash VARCHAR(255),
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
