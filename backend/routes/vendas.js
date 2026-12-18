const express = require('express');
const { query, getOne, run } = require('../database');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Listar vendas
router.get('/', auth, async (req, res) => {
  try {
    let vendas;
    if (req.usuario.tipo === 'admin') {
      vendas = await query('SELECT v.*, p.nome as produto_nome, u.nome as cliente_nome FROM vendas v LEFT JOIN produtos p ON v.produto_id = p.id LEFT JOIN usuarios u ON v.cliente_email = u.email ORDER BY v.criado_em DESC');
    } else {
      vendas = await query('SELECT v.*, p.nome as produto_nome FROM vendas v LEFT JOIN produtos p ON v.produto_id = p.id WHERE v.afiliado_id = ? ORDER BY v.criado_em DESC', [req.usuario.id]);
    }
    res.json({ vendas });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Criar venda
router.post('/', auth, async (req, res) => {
  try {
    const { produto_id, cliente_nome, cliente_email, valor, comissao_valor, metodo_pagamento, transacao_id } = req.body;
    const id = require('crypto').randomUUID();
    await run(
      'INSERT INTO vendas (id, produto_id, afiliado_id, cliente_nome, cliente_email, valor, comissao_valor, metodo_pagamento, transacao_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, produto_id, req.usuario.id, cliente_nome, cliente_email, valor || 0, comissao_valor || 0, metodo_pagamento, transacao_id]
    );
    res.json({ sucesso: true, id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
