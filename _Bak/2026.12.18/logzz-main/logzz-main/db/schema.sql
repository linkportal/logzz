-- ============================================
-- Logzz01 - Schema do Banco de Dados Neon
-- Rode este SQL no SQL Editor do seu projeto Neon
-- ============================================

-- Habilitar extensão UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabela de usuários (produtores, fornecedores, afiliados, admin)
CREATE TABLE IF NOT EXISTS usuarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome VARCHAR(200) NOT NULL,
    email VARCHAR(200) UNIQUE NOT NULL,
    senha_hash VARCHAR(255) NOT NULL,
    tipo VARCHAR(50) NOT NULL CHECK (tipo IN ('produtor', 'fornecedor', 'afiliado', 'admin')),
    cpf_cnpj VARCHAR(20),
    telefone VARCHAR(20),
    cidade VARCHAR(100),
    estado VARCHAR(2),
    ativo BOOLEAN DEFAULT TRUE,
    criado_em TIMESTAMPTZ DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de produtos (cadastro dos produtores/fornecedores)
CREATE TABLE IF NOT EXISTS produtos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    produtor_id UUID REFERENCES usuarios(id) ON DELETE CASCADE,
    fornecedor_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
    nome VARCHAR(200) NOT NULL,
    descricao TEXT,
    preco DECIMAL(10,2) NOT NULL DEFAULT 0,
    preco_promocional DECIMAL(10,2),
    estoque INTEGER DEFAULT 0,
    categoria VARCHAR(100),
    imagem_url VARCHAR(500),
    ativo BOOLEAN DEFAULT TRUE,
    comissao_percentual DECIMAL(5,2) DEFAULT 10, -- % comissão para afiliado
    criado_em TIMESTAMPTZ DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de links de afiliado (rastreamento)
CREATE TABLE IF NOT EXISTS links_afiliado (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    afiliado_id UUID REFERENCES usuarios(id) ON DELETE CASCADE,
    produto_id UUID REFERENCES produtos(id) ON DELETE CASCADE,
    codigo_rastreamento VARCHAR(100) UNIQUE NOT NULL,
    url_destino VARCHAR(500),
    cliques INTEGER DEFAULT 0,
    vendas INTEGER DEFAULT 0,
    comissao_total DECIMAL(10,2) DEFAULT 0,
    ativo BOOLEAN DEFAULT TRUE,
    criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de vendas
CREATE TABLE IF NOT EXISTS vendas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    produto_id UUID REFERENCES produtos(id) ON DELETE SET NULL,
    afiliado_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
    cliente_nome VARCHAR(200),
    cliente_email VARCHAR(200),
    valor DECIMAL(10,2) NOT NULL DEFAULT 0,
    comissao_valor DECIMAL(10,2) DEFAULT 0,
    status VARCHAR(50) NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'aprovado', 'pago', 'cancelado')),
    metodo_pagamento VARCHAR(50),
    transacao_id VARCHAR(200), -- ID da transação no gateway/Logzz
    criado_em TIMESTAMPTZ DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de comissões pagas
CREATE TABLE IF NOT EXISTS comissoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    afiliado_id UUID REFERENCES usuarios(id) ON DELETE CASCADE,
    venda_id UUID REFERENCES vendas(id) ON DELETE CASCADE,
    valor DECIMAL(10,2) NOT NULL DEFAULT 0,
    status VARCHAR(50) NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'pago', 'cancelado')),
    data_pagamento TIMESTAMPTZ,
    criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_usuarios_email ON usuarios(email);
CREATE INDEX IF NOT EXISTS idx_usuarios_tipo ON usuarios(tipo);
CREATE INDEX IF NOT EXISTS idx_produtos_produtor ON produtos(produtor_id);
CREATE INDEX IF NOT EXISTS idx_produtos_ativo ON produtos(ativo);
CREATE INDEX IF NOT EXISTS idx_links_afiliado_codigo ON links_afiliado(codigo_rastreamento);
CREATE INDEX IF NOT EXISTS idx_links_afiliado_afiliado ON links_afiliado(afiliado_id);
CREATE INDEX IF NOT EXISTS idx_vendas_afiliado ON vendas(afiliado_id);
CREATE INDEX IF NOT EXISTS idx_vendas_status ON vendas(status);
CREATE INDEX IF NOT EXISTS idx_comissoes_afiliado ON comissoes(afiliado_id);

-- Inserir usuário admin padrão (senha: admin123)
-- Em produção, use hash gerado pelo backend
INSERT INTO usuarios (nome, email, senha_hash, tipo, cpf_cnpj, telefone, cidade, estado)
VALUES (
    'Administrador Logzz',
    'admin@logzz01.com',
    '$2b$10$rXz9K8L7M6N5O4P3Q2R1S0T1U2V3W4X5Y6Z7A8B9C0D1E2F3G4H',
    'admin',
    '00.000.000/0001-00',
    '(11) 99999-9999',
    'São Paulo',
    'SP'
) ON CONFLICT (email) DO NOTHING;

-- Inserir produtos de exemplo
INSERT INTO produtos (produtor_id, nome, descricao, preco, estoque, categoria, imagem_url, comissao_percentual)
SELECT 
    u.id,
    'Curso Online Marketing Digital',
    'Curso completo de marketing digital para afiliados',
    197.00,
    100,
    'Cursos',
    'https://via.placeholder.com/300x200?text=Curso+Marketing',
    20
FROM usuarios u WHERE u.email = 'admin@logzz01.com'
ON CONFLICT DO NOTHING;

INSERT INTO produtos (produtor_id, nome, descricao, preco, estoque, categoria, imagem_url, comissao_percentual)
SELECT 
    u.id,
    'Ebook Vendas pela Internet',
    'Guia prático para vender produtos online como afiliado',
    47.00,
    500,
    'Ebooks',
    'https://via.placeholder.com/300x200?text=Ebook+Vendas',
    30
FROM usuarios u WHERE u.email = 'admin@logzz01.com'
ON CONFLICT DO NOTHING;

-- ============================================
-- FIM DO SCHEMA
-- ============================================