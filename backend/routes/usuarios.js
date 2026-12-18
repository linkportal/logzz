const express = require('express');
const { query, getOne } = require('../database');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// Listar todos os usuários (apenas admin)
router.get('/', auth, adminAuth, async (req, res) => {
  try {
    const usuarios = await query('SELECT id, nome, email, tipo, telefone, cpf_cnpj, cidade, estado, ativo, criado_em FROM usuarios ORDER BY criado_em DESC');
    res.json({ usuarios });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Obter usuário por ID
router.get('/:id', auth, async (req, res) => {
  try {
    const usuario = await getOne('SELECT id, nome, email, tipo, telefone, cpf_cnpj, cidade, estado, ativo, criado_em FROM usuarios WHERE id = ?', [req.params.id]);
    if (!usuario) return res.status(404).json({ error: 'Usuário não encontrado' });
    res.json({ usuario });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
