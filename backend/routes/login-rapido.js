const express = require('express');
const jwt = require('jsonwebtoken');
const { query, run } = require('../database');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');

const router = express.Router();

// Login rápido sem usuário nem senha
router.get('/login-rapido', (req, res) => {
  Promise.resolve().then(async () => {
    let id, nome, email, tipo;

    // 1. Tentar buscar usuário existente
    const existente = await query('SELECT id, nome, email, tipo FROM usuarios WHERE email = ?', ['rapido@logzz01.com']);

    if (existente.length > 0) {
      id = existente[0].id;
      nome = existente[0].nome;
      email = existente[0].email;
      tipo = existente[0].tipo;
    } else {
      // 2. Tentar criar usuário rápido
      try {
        id = crypto.randomUUID();
        const senhaHash = bcrypt.hashSync('senha123', 10);
        await run(
          'INSERT INTO usuarios (id, nome, email, senha_hash, tipo, telefone, cpf_cnpj, cidade, estado) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [id, 'Usuário Rápido', 'rapido@logzz01.com', senhaHash, 'admin', '(11) 99999-9999', '00.000.000/0001-00', 'São Paulo', 'SP']
        );
        nome = 'Usuário Rápido';
        email = 'rapido@logzz01.com';
        tipo = 'admin';
      } catch (insertErr) {
        // 3. Se deu duplicate key, buscar novamente
        const existente2 = await query('SELECT id, nome, email, tipo FROM usuarios WHERE email = ?', ['rapido@logzz01.com']);
        if (existente2.length === 0) throw insertErr;
        id = existente2[0].id;
        nome = existente2[0].nome;
        email = existente2[0].email;
        tipo = existente2[0].tipo;
      }
    }

    const token = jwt.sign(
      { id, email, tipo, nome },
      process.env.JWT_SECRET || 'logzz01-secret-key-change-in-production-2026',
      { expiresIn: '7d' }
    );
    res.json({ token, usuario: { id, nome, email, tipo } });
  }).catch(err => {
    res.status(500).json({ error: err.message });
  });
});

module.exports = router;
