const express = require('express');
const { neon } = require('@neondatabase/serverless');

const router = express.Router();

// TESTE: Verificar formato bruto do Neon
router.get('/debug-bruto', async (req, res) => {
  try {
    const sql = neon(process.env.DATABASE_URL);
    const resultado = await sql.query('SELECT 1 as teste');
    res.json({ 
      sucesso: true, 
      resultado_tipo: typeof resultado,
      resultado_chaves: Object.keys(resultado || {}),
      resultado_json: JSON.stringify(resultado || null),
      resultado_rows: resultado?.rows,
      resultado_length: resultado?.rows?.length
    });
  } catch (err) {
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

module.exports = router;
