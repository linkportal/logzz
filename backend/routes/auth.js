const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { getDb, query, getOne, run } = require('../database');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, senha } = req.body;
    const usuario = await getOne('SELECT * FROM usuarios WHERE email = ?', [email]);
    if (!usuario) return res.status(401).json({ error: 'Usuário ou senha inválidos' });
    const senhaValida = await bcrypt.compare(senha, usuario.senha_hash);
    if (!senhaValida) return res.status(401).json({ error: 'Usuário ou senha inválidos' });
    const token = jwt.sign(
      { id: usuario.id, email: usuario.email, tipo: usuario.tipo, nome: usuario.nome },
      process.env.JWT_SECRET || 'logzz01-secret-key-change-in-production-2026',
      { expiresIn: '7d' }
    );
    res.json({ token, usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email, tipo: usuario.tipo } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Cadastro
router.post('/cadastro', async (req, res) => {
  try {
    const { nome, email, senha, tipo, telefone, cpf_cnpj, cidade, estado } = req.body;
    const existente = await getOne('SELECT id FROM usuarios WHERE email = ?', [email]);
    if (existente) return res.status(400).json({ error: 'E-mail já cadastrado' });
    const senhaHash = await bcrypt.hash(senha, 10);
    const id = require('crypto').randomUUID();
    await run(
      'INSERT INTO usuarios (id, nome, email, senha_hash, tipo, telefone, cpf_cnpj, cidade, estado) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, nome, email, senhaHash, tipo || 'produtor', telefone, cpf_cnpj, cidade, estado]
    );
    const token = jwt.sign(
      { id, email, tipo: tipo || 'produtor', nome },
      process.env.JWT_SECRET || 'logzz01-secret-key-change-in-production-2026',
      { expiresIn: '7d' }
    );
    res.json({ token, usuario: { id, nome, email, tipo: tipo || 'produtor' } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Perfil do usuário logado
router.get('/perfil', auth, async (req, res) => {
  try {
    const usuario = await getOne('SELECT id, nome, email, tipo, telefone, cpf_cnpj, cidade, estado, ativo, criado_em FROM usuarios WHERE id = ?', [req.usuario.id]);
    if (!usuario) return res.status(404).json({ error: 'Usuário não encontrado' });
    res.json({ usuario });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
