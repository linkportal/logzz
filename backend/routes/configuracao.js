const express = require('express');
const { query, getOne, run } = require('../database');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Buscar configuração da empresa (único registro)
router.get('/', auth, async (req, res) => {
  try {
    const config = await query('SELECT * FROM configuracao_empresa ORDER BY criado_em DESC LIMIT 1');
    if (config.length === 0) {
      return res.json({ empresa: null });
    }
    res.json({ empresa: config[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Salvar ou atualizar configuração da empresa
router.post('/', auth, async (req, res) => {
  try {
    const {
      razao_social,
      nome_fantasia,
      cnpj,
      endereco,
      cidade,
      estado,
      cep,
      telefone,
      email,
      ie,
      im
    } = req.body;

    // Verificar se já existe um registro
    const existente = await query('SELECT id FROM configuracao_empresa LIMIT 1');

    if (existente.length > 0) {
      // Atualizar registro existente
      await run(
        `UPDATE configuracao_empresa SET
          razao_social = ?, nome_fantasia = ?, cnpj = ?, endereco = ?,
          cidade = ?, estado = ?, cep = ?, telefone = ?, email = ?,
          ie = ?, im = ?, atualizado_em = NOW()
        WHERE id = ?`,
        [razao_social, nome_fantasia, cnpj, endereco, cidade, estado, cep, telefone, email, ie, im, existente[0].id]
      );
      res.json({ sucesso: true, mensagem: 'Dados da empresa atualizados com sucesso!' });
    } else {
      // Inserir novo registro
      const id = require('crypto').randomUUID();
      await run(
        `INSERT INTO configuracao_empresa
          (id, razao_social, nome_fantasia, cnpj, endereco, cidade, estado, cep, telefone, email, ie, im)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, razao_social, nome_fantasia, cnpj, endereco, cidade, estado, cep, telefone, email, ie, im]
      );
      res.json({ sucesso: true, mensagem: 'Dados da empresa salvos com sucesso!' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
