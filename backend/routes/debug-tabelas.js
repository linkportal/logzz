const express = require('express');
const { query } = require('../database');

const router = express.Router();

// DEBUG: Listar todas as tabelas
router.get('/debug-tabelas', async (req, res) => {
  try {
    const tabelas = await query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);
    res.json({ tabelas });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DEBUG: Listar todos os usuários (sem autenticação)
router.get('/debug-usuarios-todos', async (req, res) => {
  try {
    const usuarios = await query('SELECT id, nome, email, tipo, ativo, criado_em FROM usuarios ORDER BY criado_em DESC');
    res.json({ usuarios, total: usuarios.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DEBUG: Listar todos os produtos (sem autenticação)
router.get('/debug-produtos-todos', async (req, res) => {
  try {
    const produtos = await query('SELECT * FROM produtos ORDER BY criado_em DESC');
    res.json({ produtos, total: produtos.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DEBUG: Criar produto de teste
router.get('/debug-criar-produto', async (req, res) => {
  try {
    const id = require('crypto').randomUUID();
    await query(
      'INSERT INTO produtos (id, produtor_id, nome, descricao, preco, estoque, categoria, imagem_url, comissao_percentual) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, 'teste-id-produtor', 'Produto Teste Neon', 'Produto de teste criado via API', 99.90, 10, 'Eletrônicos', 'https://via.placeholder.com/300x200', 20]
    );
    const produtos = await query('SELECT * FROM produtos ORDER BY criado_em DESC LIMIT 5');
    res.json({ sucesso: true, produtos });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
