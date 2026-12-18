const express = require('express');
const { query, run } = require('../database');
const crypto = require('crypto');

const router = express.Router();

// DEBUG: INSERT com crypto.randomUUID
router.get('/debug-insert-uuid', async (req, res) => {
  try {
    const id = crypto.randomUUID();
    await run(
      'INSERT INTO usuarios (id, nome, email, senha_hash, tipo, telefone, cpf_cnpj, cidade, estado) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, 'Teste UUID', 'testeuuid@test.com', 'hash-fake', 'admin', '(11) 99999-9999', '00.000.000/0001-00', 'São Paulo', 'SP']
    );
    const usuarios = await query('SELECT id, nome, email FROM usuarios WHERE email = ?', ['testeuuid@test.com']);
    res.json({ sucesso: true, id, usuarios });
  } catch (err) {
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

module.exports = router;
