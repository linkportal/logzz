const express = require('express');
const { query } = require('../database');

const router = express.Router();

// TESTE: Query simples sem parâmetros
router.get('/debug-query-simples', async (req, res) => {
  try {
    const resultado = await query('SELECT 1 as teste');
    res.json({ sucesso: true, resultado, tipo: typeof resultado, length: resultado ? resultado.length : 'null' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
