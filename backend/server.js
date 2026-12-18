require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { getDb, initDb } = require('./database');

const app = express();
const PORT = process.env.PORT || 3232;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..')));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/produtos', require('./routes/produtos'));
app.use('/api/usuarios', require('./routes/usuarios'));
app.use('/api/vendas', require('./routes/vendas'));
app.use('/api/configuracao', require('./routes/configuracao'));
app.use('/api/debug', require('./routes/debug'));
app.use('/api/auth', require('./routes/login-rapido'));
app.use('/api/debug', require('./routes/debug-tabelas'));
app.use('/api/debug', require('./routes/debug-conexao'));
app.use('/api/debug', require('./routes/debug-simples'));
app.use('/api/debug', require('./routes/debug-bruto'));
app.use('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'admin.html'));
});

app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(__dirname, '..', 'index.html'));
  }
});

async function start() {
  try {
    await initDb();
    console.log('Banco de dados inicializado e tabelas verificadas');
  } catch (err) {
    console.warn('Aviso: banco de dados Neon não configurado. Usando modo demo.');
    console.warn('Configure DATABASE_URL no backend/.env para usar o Neon.');
  }
  app.listen(PORT, '0.0.0.0', () => {
    console.log('Logzz01 API rodando em http://localhost:' + PORT);
    console.log('Frontend em http://192.168.15.10:' + PORT);
  });
}

start().catch(console.error);
