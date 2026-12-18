require('dotenv').config();
const { neon } = require('@neondatabase/serverless');

function pgParams(sqlText, params = []) {
  let paramIndex = 1;
  const converted = sqlText.replace(/\?/g, () => '$' + paramIndex++);
  return { sql: converted, params };
}

const sql = neon(process.env.DATABASE_URL);

async function query(sqlText, params = []) {
  const { sql: converted, params: pgParamsArr } = pgParams(sqlText, params);
  const resultado = await sql.query(converted, pgParamsArr);
  // Neon serverless retorna array direto, não { rows: [...] }
  return Array.isArray(resultado) ? resultado : (resultado.rows || []);
}

async function getOne(sqlText, params = []) {
  const { sql: converted, params: pgParamsArr } = pgParams(sqlText, params);
  const resultado = await sql.query(converted, pgParamsArr);
  const rows = Array.isArray(resultado) ? resultado : (resultado.rows || []);
  return rows.length > 0 ? rows[0] : undefined;
}

async function run(sqlText, params = []) {
  const { sql: converted, params: pgParamsArr } = pgParams(sqlText, params);
  await sql.query(converted, pgParamsArr);
}

async function getDb() {
  await sql.query('SELECT 1');
  return { sql };
}

async function initDb() {
  console.log('Iniciando criação de tabelas no Neon...');

  await run('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');
  console.log('Extensão uuid-ossp habilitada');

  await run(`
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
    )
  `);
  console.log('Tabela usuarios criada');

  await run(`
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
      comissao_percentual DECIMAL(5,2) DEFAULT 10,
      criado_em TIMESTAMPTZ DEFAULT NOW(),
      atualizado_em TIMESTAMPTZ DEFAULT NOW()
    )
  `);
  console.log('Tabela produtos criada');

  await run(`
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
      transacao_id VARCHAR(200),
      criado_em TIMESTAMPTZ DEFAULT NOW(),
      atualizado_em TIMESTAMPTZ DEFAULT NOW()
    )
  `);
  console.log('Tabela vendas criada');

  await run(`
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
    )
  `);
  console.log('Tabela links_afiliado criada');

  await run(`
    CREATE TABLE IF NOT EXISTS comissoes (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      afiliado_id UUID REFERENCES usuarios(id) ON DELETE CASCADE,
      venda_id UUID REFERENCES vendas(id) ON DELETE CASCADE,
      valor DECIMAL(10,2) NOT NULL DEFAULT 0,
      status VARCHAR(50) NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'pago', 'cancelado')),
      data_pagamento TIMESTAMPTZ,
      criado_em TIMESTAMPTZ DEFAULT NOW()
    )
  `);
  console.log('Tabela comissoes criada');

  const adminExistente = await getOne('SELECT id FROM usuarios WHERE email = ?', ['admin@logzz01.com']);
  if (!adminExistente) {
    const bcrypt = require('bcryptjs');
    const id = require('crypto').randomUUID();
    const senhaHash = bcrypt.hashSync('admin123', 10);
    await run(
      'INSERT INTO usuarios (id, nome, email, senha_hash, tipo, telefone, cpf_cnpj, cidade, estado) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, 'Administrador', 'admin@logzz01.com', senhaHash, 'admin', '(11) 99999-9999', '00.000.000/0001-00', 'São Paulo', 'SP']
    );
    console.log('Usuário admin padrão inserido');
  }

  // Tabela de configuração da empresa (dados para nota fiscal)
  await run(`
    CREATE TABLE IF NOT EXISTS configuracao_empresa (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      razao_social VARCHAR(200),
      nome_fantasia VARCHAR(200),
      cnpj VARCHAR(20),
      endereco TEXT,
      cidade VARCHAR(100),
      estado VARCHAR(2),
      cep VARCHAR(10),
      telefone VARCHAR(20),
      email VARCHAR(200),
      ie VARCHAR(50),
      im VARCHAR(50),
      criado_em TIMESTAMPTZ DEFAULT NOW(),
      atualizado_em TIMESTAMPTZ DEFAULT NOW()
    )
  `);
  console.log('Tabela configuracao_empresa criada');

  console.log('Todas as tabelas criadas/verificadas com sucesso no Neon');
}

module.exports = { getDb, query, getOne, run, initDb, sql };
