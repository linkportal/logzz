const express = require('express');
const { query, getOne, run } = require('../database');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// Listar produtos
router.get('/', auth, async (req, res) => {
  try {
    const produtos = await query('SELECT p.*, u.nome as produtor_nome FROM produtos p LEFT JOIN usuarios u ON p.produtor_id = u.id WHERE p.ativo = TRUE ORDER BY p.criado_em DESC');
    res.json({ produtos });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Criar produto
router.post('/', auth, async (req, res) => {
  try {
    const { nome, descricao, preco, estoque, categoria, imagem_url, comissao_percentual } = req.body;
    const id = require('crypto').randomUUID();
    await run(
      'INSERT INTO produtos (id, produtor_id, nome, descricao, preco, estoque, categoria, imagem_url, comissao_percentual) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, req.usuario.id, nome, descricao, preco || 0, estoque || 0, categoria, imagem_url, comissao_percentual || 10]
    );
    res.json({ sucesso: true, id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Atualizar produto
router.put('/:id', auth, async (req, res) => {
  try {
    const { nome, descricao, preco, estoque, categoria, imagem_url, comissao_percentual, ativo } = req.body;
    await run(
      'UPDATE produtos SET nome = ?, descricao = ?, preco = ?, estoque = ?, categoria = ?, imagem_url = ?, comissao_percentual = ?, ativo = ? WHERE id = ? AND produtor_id = ?',
      [nome, descricao, preco, estoque, categoria, imagem_url, comissao_percentual, ativo !== undefined ? ativo : true, req.params.id, req.usuario.id]
    );
    res.json({ sucesso: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Deletar produto
router.delete('/:id', auth, async (req, res) => {
  try {
    await run('DELETE FROM produtos WHERE id = ? AND produtor_id = ?', [req.params.id, req.usuario.id]);
    res.json({ sucesso: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
