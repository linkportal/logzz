const express = require('express');
const { query, run, initDb } = require('../database');

const router = express.Router();

// TESTE: Verificar conexão com o banco
router.get('/debug-conexao', async (req, res) => {
  try {
    const resultado = await query('SELECT 1 as teste, current_database() as banco, current_user as usuario');
    res.json({ sucesso: true, resultado });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// TESTE: Criar tabela simples
router.get('/debug-criar-tabela-teste', async (req, res) => {
  try {
    await run('CREATE TABLE IF NOT EXISTS teste_tabela (id SERIAL PRIMARY KEY, nome VARCHAR(100), criado_em TIMESTAMP DEFAULT NOW())');
    const resultado = await query('SELECT * FROM teste_tabela');
    res.json({ sucesso: true, mensagem: 'Tabela teste_tabela criada', dados: resultado });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// TESTE: Re-executar initDb
router.get('/debug-reinit', async (req, res) => {
  try {
    await initDb();
    res.json({ sucesso: true, mensagem: 'initDb executado com sucesso' });
  } catch (err) {
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

module.exports = router;
