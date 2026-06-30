const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;
const DB_PATH = path.join(__dirname, 'data', 'db.json');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── Leitura e escrita do banco JSON ──────────────────────
function readDB() {
  try {
    if (!fs.existsSync(DB_PATH)) return { entries: [], professionals: [], rate: 5.93 };
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  } catch {
    return { entries: [], professionals: [], rate: 5.93 };
  }
}

function writeDB(data) {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

// ── Rotas ────────────────────────────────────────────────

// Buscar tudo
app.get('/api/data', (req, res) => {
  res.json(readDB());
});

// Adicionar atendimento
app.post('/api/entries', (req, res) => {
  const db = readDB();
  const entry = { id: Date.now(), ...req.body };
  db.entries.unshift(entry);
  writeDB(db);
  res.json(entry);
});

// Deletar atendimento
app.delete('/api/entries/:id', (req, res) => {
  const db = readDB();
  db.entries = db.entries.filter(e => e.id !== parseInt(req.params.id));
  writeDB(db);
  res.json({ ok: true });
});

// Adicionar profissional
app.post('/api/professionals', (req, res) => {
  const db = readDB();
  const { name } = req.body;
  if (!name || db.professionals.includes(name)) {
    return res.status(400).json({ error: 'Nome inválido ou já cadastrado' });
  }
  db.professionals = [...db.professionals, name].sort();
  writeDB(db);
  res.json(db.professionals);
});

// Deletar profissional
app.delete('/api/professionals/:name', (req, res) => {
  const db = readDB();
  db.professionals = db.professionals.filter(p => p !== req.params.name);
  writeDB(db);
  res.json(db.professionals);
});

// Atualizar câmbio
app.put('/api/rate', (req, res) => {
  const db = readDB();
  db.rate = parseFloat(req.body.rate) || db.rate;
  writeDB(db);
  res.json({ rate: db.rate });
});

// ── Start ─────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n✅ Servidor rodando em http://localhost:${PORT}\n`);
  console.log('   Abra o link acima no seu navegador.');
  console.log('   Dados salvos em: ./data/db.json\n');
});
