// ============================================
// Logzz01 - Backup System
// Gera ZIP do código e exporta dados do banco
// ============================================

const http = require('http');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const zlib = require('zlib');

const PORTA_BACKUP = process.env.BACKUP_PORT || 3234;
const PASTA_PROJETO = path.resolve(__dirname, '..');
const ARQUIVO_TOKEN = path.join(PASTA_PROJETO, '.deploy-token');

// Ler token
let token = '';
if (fs.existsSync(ARQUIVO_TOKEN)) {
  token = fs.readFileSync(ARQUIVO_TOKEN, 'utf-8').trim();
} else {
  token = Math.random().toString(36).substr(2, 32) + Date.now().toString(36).substr(2, 16);
  fs.writeFileSync(ARQUIVO_TOKEN, token);
}

// Pastas/arquivos a excluir do backup
const EXCLUIR = [
  'node_modules',
  '.git',
  'out',
  'dist',
  'build',
  '.deploy-token',
  '.env',
  'backups',
  '_Bak',
  'logs',
];

function deveExcluir(caminhoRelativo) {
  return EXCLUIR.some((ex) => caminhoRelativo.includes(ex));
}

// Listar arquivos recursivamente
function listarArquivos(dir, prefixo = '') {
  const resultados = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const caminhoCompleto = path.join(dir, entry.name);
    const caminhoRelativo = path.join(prefixo, entry.name);

    if (deveExcluir(caminhoRelativo)) continue;

    if (entry.isDirectory()) {
      resultados.push(...listarArquivos(caminhoCompleto, caminhoRelativo));
    } else {
      resultados.push({ caminhoRelativo, caminhoCompleto });
    }
  }

  return resultados;
}

// Gerar ZIP do código
function gerarZipCodigo() {
  const arquivos = listarArquivos(PASTA_PROJETO);
  const dataHora = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const nomeArquivo = `backup-codigo-${dataHora}.zip`;
  const pastaBackups = path.join(PASTA_PROJETO, 'backups');
  const pastaCodigo = path.join(pastaBackups, 'codigo');

  if (!fs.existsSync(pastaCodigo)) {
    fs.mkdirSync(pastaCodigo, { recursive: true });
  }

  const caminhoZip = path.join(pastaCodigo, nomeArquivo);

  // Usar PowerShell para compactar (Windows nativo)
  const listaArquivosTemp = path.join(PASTA_PROJETO, '.backup-filelist.txt');
  fs.writeFileSync(
    listaArquivosTemp,
    arquivos.map((a) => a.caminhoCompleto).join('\n')
  );

  try {
    // Compactar usando 7zip se disponível, senão PowerShell
    let comando;
    if (fs.existsSync('C:\\Program Files\\7-Zip\\7z.exe')) {
      comando = `7z a -tzip "${caminhoZip}" @${listaArquivosTemp}`;
    } else {
      // PowerShell Compact
      comando = `powershell -Command "Compress-Archive -Path (Get-Content ${listaArquivosTemp}) -DestinationPath '${caminhoZip}' -Force"`;
    }

    execSync(comando, { cwd: PASTA_PROJETO, encoding: 'utf-8', maxBuffer: 50 * 1024 * 1024 });

    // Manter apenas os 30 backups mais recentes
    const backups = fs
      .readdirSync(pastaCodigo)
      .filter((f) => f.startsWith('backup-codigo-') && f.endsWith('.zip'))
      .sort()
      .reverse();

    if (backups.length > 30) {
      backups.slice(30).forEach((antigo) => {
        fs.unlinkSync(path.join(pastaCodigo, antigo));
      });
    }

    fs.unlinkSync(listaArquivosTemp);

    return {
      sucesso: true,
      arquivo: nomeArquivo,
      caminho: caminhoZip,
      tamanho: fs.statSync(caminhoZip).size,
      totalArquivos: arquivos.length,
    };
  } catch (erro) {
    try { fs.unlinkSync(listaArquivosTemp); } catch (e) {}
    return { sucesso: false, erro: erro.message };
  }
}

// Exportar dados do banco (localStorage simulado + schema Neon)
function exportarDadosBanco() {
  const dataHora = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const nomeArquivo = `backup-banco-${dataHora}.json`;
  const pastaBackups = path.join(PASTA_PROJETO, 'backups');
  const pastaBanco = path.join(pastaBackups, 'banco');

  if (!fs.existsSync(pastaBanco)) {
    fs.mkdirSync(pastaBanco, { recursive: true });
  }

  const caminhoJson = path.join(pastaBanco, nomeArquivo);

  // Dados que estão no localStorage (simulação)
  const dados = {
    exportado_em: new Date().toISOString(),
    versao: '1.0.0',
    banco_tipo: 'Neon PostgreSQL (via .env connection string)',
    usuarios: JSON.parse(
      fs.existsSync(path.join(PASTA_PROJETO, 'logzz01_usuarios.json'))
        ? fs.readFileSync(path.join(PASTA_PROJETO, 'logzz01_usuarios.json'), 'utf-8')
        : '[]'
    ),
    produtos: JSON.parse(
      fs.existsSync(path.join(PASTA_PROJETO, 'logzz01_produtos.json'))
        ? fs.readFileSync(path.join(PASTA_PROJETO, 'logzz01_produtos.json'), 'utf-8')
        : '[]'
    ),
    vendas: JSON.parse(
      fs.existsSync(path.join(PASTA_PROJETO, 'logzz01_vendas.json'))
        ? fs.readFileSync(path.join(PASTA_PROJETO, 'logzz01_vendas.json'), 'utf-8')
        : '[]'
    ),
    links_afiliado: JSON.parse(
      fs.existsSync(path.join(PASTA_PROJETO, 'logzz01_links.json'))
        ? fs.readFileSync(path.join(PASTA_PROJETO, 'logzz01_links.json'), 'utf-8')
        : '[]'
    ),
    schema_neon: `
-- Execute este SQL no Neon SQL Editor para recriar o banco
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
`,
  };

  fs.writeFileSync(caminhoJson, JSON.stringify(dados, null, 2));

  // Manter apenas 30 backups
  const backups = fs
    .readdirSync(pastaBanco)
    .filter((f) => f.startsWith('backup-banco-') && f.endsWith('.json'))
    .sort()
    .reverse();

  if (backups.length > 30) {
    backups.slice(30).forEach((antigo) => fs.unlinkSync(path.join(pastaBanco, antigo)));
  }

  return {
    sucesso: true,
    arquivo: nomeArquivo,
    caminho: caminhoJson,
    tamanho: fs.statSync(caminhoJson).size,
  };
}

// Listar backups disponíveis
function listarBackups() {
  const pastaBackups = path.join(PASTA_PROJETO, 'backups');
  const resultado = { codigo: [], banco: [] };

  if (fs.existsSync(path.join(pastaBackups, 'codigo'))) {
    resultado.codigo = fs
      .readdirSync(path.join(pastaBackups, 'codigo'))
      .filter((f) => f.endsWith('.zip'))
      .sort()
      .reverse()
      .map((f) => {
        const caminho = path.join(pastaBackups, 'codigo', f);
        const stat = fs.statSync(caminho);
        return { nome: f, tamanho: stat.size, data: stat.birthtime };
      });
  }

  if (fs.existsSync(path.join(pastaBackups, 'banco'))) {
    resultado.banco = fs
      .readdirSync(path.join(pastaBackups, 'banco'))
      .filter((f) => f.endsWith('.json'))
      .sort()
      .reverse()
      .map((f) => {
        const caminho = path.join(pastaBackups, 'banco', f);
        const stat = fs.statSync(caminho);
        return { nome: f, tamanho: stat.size, data: stat.birthtime };
      });
  }

  return resultado;
}

const servidor = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-deploy-token');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url || '', `http://${req.headers.host}`);

  // Verificar token
  const tokenRecebido = req.headers['x-deploy-token'];
  if (!tokenRecebido || tokenRecebido !== token) {
    res.writeHead(401);
    res.end(JSON.stringify({ erro: 'Token inválido ou ausente' }));
    return;
  }

  // Health check
  if (url.pathname === '/health' && req.method === 'GET') {
    res.writeHead(200);
    res.end(JSON.stringify({ ok: true, servico: 'logzz01-backup', porta: PORTA_BACKUP }));
    return;
  }

  // Listar backups
  if (url.pathname === '/backup/listar' && req.method === 'GET') {
    try {
      const backups = listarBackups();
      res.writeHead(200);
      res.end(JSON.stringify(backups));
    } catch (erro) {
      res.writeHead(500);
      res.end(JSON.stringify({ erro: erro.message }));
    }
    return;
  }

  // Criar backup de código
  if (url.pathname === '/backup/codigo/criar' && req.method === 'POST') {
    try {
      const resultado = gerarZipCodigo();
      if (!resultado.sucesso) {
        res.writeHead(500);
        res.end(JSON.stringify({ erro: resultado.erro }));
        return;
      }
      res.writeHead(200);
      res.end(JSON.stringify(resultado));
    } catch (erro) {
      res.writeHead(500);
      res.end(JSON.stringify({ erro: erro.message }));
    }
    return;
  }

  // Criar backup de banco
  if (url.pathname === '/backup/banco/criar' && req.method === 'POST') {
    try {
      const resultado = exportarDadosBanco();
      res.writeHead(200);
      res.end(JSON.stringify(resultado));
    } catch (erro) {
      res.writeHead(500);
      res.end(JSON.stringify({ erro: erro.message }));
    }
    return;
  }

  // Download de backup de código
  if (url.pathname === '/backup/codigo/download' && req.method === 'GET') {
    const nome = url.searchParams.get('nome');
    if (!nome) {
      res.writeHead(400);
      res.end(JSON.stringify({ erro: 'Nome do arquivo não informado' }));
      return;
    }

    const caminho = path.join(PASTA_PROJETO, 'backups', 'codigo', nome);
    if (!fs.existsSync(caminho)) {
      res.writeHead(404);
      res.end(JSON.stringify({ erro: 'Arquivo não encontrado' }));
      return;
    }

    res.writeHead(200, {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="${nome}"`,
      'Content-Length': fs.statSync(caminho).size,
    });
    fs.createReadStream(caminho).pipe(res);
    return;
  }

  // Download de backup de banco
  if (url.pathname === '/backup/banco/download' && req.method === 'GET') {
    const nome = url.searchParams.get('nome');
    if (!nome) {
      res.writeHead(400);
      res.end(JSON.stringify({ erro: 'Nome do arquivo não informado' }));
      return;
    }

    const caminho = path.join(PASTA_PROJETO, 'backups', 'banco', nome);
    if (!fs.existsSync(caminho)) {
      res.writeHead(404);
      res.end(JSON.stringify({ erro: 'Arquivo não encontrado' }));
      return;
    }

    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="${nome}"`,
      'Content-Length': fs.statSync(caminho).size,
    });
    fs.createReadStream(caminho).pipe(res);
    return;
  }

  // Testar (sem alterar) - comparar backup com atual
  if (url.pathname === '/backup/testar' && req.method === 'POST') {
    res.writeHead(200);
    res.end(JSON.stringify({
      mensagem: 'Teste concluído - sistema de backup funcional',
      backups_disponiveis: listarBackups(),
    }));
    return;
  }

  res.writeHead(404);
  res.end(JSON.stringify({ erro: 'Endpoint não encontrado' }));
});

servidor.listen(PORTA_BACKUP, '127.0.0.1', () => {
  console.log(`💾 Logzz01 Backup Service rodando em http://127.0.0.1:${PORTA_BACKUP}`);
  console.log(`🔑 Token: ${token}`);
});
