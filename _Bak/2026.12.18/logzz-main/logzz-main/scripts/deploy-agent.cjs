// ============================================
// Logzz01 - Deploy Agent (Local)
// Roda na porta 3233 e recebe requisições via /deploy-api do Vite
// ============================================

const http = require('http');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const PORTA = process.env.DEPLOY_PORT || 3233;
const PASTA_PROJETO = path.resolve(__dirname, '..');
const ARQUIVO_TOKEN = path.join(PASTA_PROJETO, '.deploy-token');

// Gerar token se não existir
let token = '';
if (fs.existsSync(ARQUIVO_TOKEN)) {
  token = fs.readFileSync(ARQUIVO_TOKEN, 'utf-8').trim();
} else {
  token = Math.random().toString(36).substr(2, 32) + Date.now().toString(36).substr(2, 16);
  fs.writeFileSync(ARQUIVO_TOKEN, token);
  console.log(`🔑 Token de deploy gerado: ${token}`);
}

function executarComando(comando) {
  try {
    const resultado = execSync(comando, { cwd: PASTA_PROJETO, encoding: 'utf-8', maxBuffer: 10 * 1024 * 1024 });
    return { sucesso: true, saida: resultado.trim() };
  } catch (erro) {
    return { sucesso: false, erro: erro.stderr ? erro.stderr.trim() : erro.message };
  }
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

  // Health check
  if (url.pathname === '/health' && req.method === 'GET') {
    res.writeHead(200);
    res.end(JSON.stringify({ ok: true, servico: 'logzz01-deploy-agent', porta: PORTA }));
    return;
  }

  // Deploy
  if (url.pathname === '/deploy' && req.method === 'POST') {
    const tokenRecebido = req.headers['x-deploy-token'];

    if (!tokenRecebido || tokenRecebido !== token) {
      res.writeHead(401);
      res.end(JSON.stringify({ erro: 'Token inválido ou ausente' }));
      return;
    }

    const mensagem = url.searchParams.get('message') || 'Deploy via painel admin';

    console.log(`🚀 Iniciando deploy: ${mensagem}`);

    // git add -A
    const add = executarComando('git add -A');
    if (!add.sucesso) {
      res.writeHead(500);
      res.end(JSON.stringify({ erro: 'Falha no git add', detalhe: add.erro }));
      return;
    }

    // Verificar se há mudanças
    const status = executarComando('git status --porcelain');
    if (!status.saida) {
      res.writeHead(200);
      res.end(JSON.stringify({ mensagem: 'Nenhuma mudança para commitar', sucesso: true }));
      return;
    }

    // git commit
    const commit = executarComando(`git commit -m "${mensagem}"`);
    if (!commit.sucesso) {
      res.writeHead(500);
      res.end(JSON.stringify({ erro: 'Falha no git commit', detalhe: commit.erro }));
      return;
    }

    // git push
    const push = executarComando('git push origin HEAD');
    if (!push.sucesso) {
      res.writeHead(500);
      res.end(JSON.stringify({ erro: 'Falha no git push', detalhe: push.erro }));
      return;
    }

    console.log(`✅ Deploy concluído: ${push.saida}`);
    res.writeHead(200);
    res.end(JSON.stringify({
      mensagem: 'Deploy concluído com sucesso!',
      saida: push.saida,
      sucesso: true,
    }));
    return;
  }

  res.writeHead(404);
  res.end(JSON.stringify({ erro: 'Endpoint não encontrado' }));
});

servidor.listen(PORTA, '127.0.0.1', () => {
  console.log(`🔧 Logzz01 Deploy Agent rodando em http://127.0.0.1:${PORTA}`);
  console.log(`🔑 Token: ${token}`);
  console.log(`📁 Projeto: ${PASTA_PROJETO}`);
});
