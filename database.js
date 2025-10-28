// Importar a biblioteca do SQLite
const Database = require('better-sqlite3');

// Criar/conectar ao banco de dados
// Se o arquivo não existir, ele será criado automaticamente
const db = new Database('produtos.db');

// Criar a tabela de produtos (se não existir)
// Isso roda uma única vez quando iniciamos o servidor
db.exec(`
  CREATE TABLE IF NOT EXISTS produtos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    preco REAL NOT NULL,
    quantidade INTEGER NOT NULL
  )
`);

console.log('✅ Banco de dados conectado e tabela criada!');

// Exportar para usar em outros arquivos
module.exports = db;