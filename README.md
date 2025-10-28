# api-com-crud-completo-express

> **Aula:** Desenvolvimento de Software para Web  
> **Professora:** Marianne Lacerda Dutra Theodoro  
> **Data:** 28 de Outubro de 2025

## 📚 Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- ✅ [Node.js](https://nodejs.org/) (versão 14 ou superior)
- ✅ Um editor de código ([VS Code](https://code.visualstudio.com/) recomendado)
- ✅ [Postman](https://www.postman.com/downloads/) ou Thunder Client (extensão do VS Code)

**Verificar se o Node está instalado:**

```bash
node --version
npm --version
```

Se aparecer a versão, está tudo certo! ✅

---

## 🚀 Passo 1: Setup do Projeto

### 1.1. Criar a pasta do projeto

Abra o terminal e execute:

```bash
# Criar pasta
mkdir api-produtos

# Entrar na pasta
cd api-produtos
```

### 1.2. Inicializar o projeto Node.js

```bash
npm init -y
```

Isso cria o arquivo `package.json` automaticamente.

### 1.3. Instalar as dependências

```bash
npm install express better-sqlite3
```

**O que instalamos?**
- `express` → Framework para criar servidor web
- `better-sqlite3` → Biblioteca para trabalhar com SQLite

### 1.4. Estrutura final do projeto

Sua pasta deve ficar assim:

```
api-produtos/
├── 📄 server.js        ← Servidor Express + Rotas (vamos criar)
├── 📄 database.js      ← Configuração SQLite (vamos criar)
├── 🗄️ produtos.db      ← Banco de dados (criado automaticamente)
├── 📦 package.json     ← Criado pelo npm init
└── 📁 node_modules/    ← Criada pelo npm install
```

---

## 🗄️ Passo 2: Configurar o Banco de Dados

### 2.1. Criar o arquivo `database.js`

Crie um arquivo chamado `database.js` na raiz do projeto e cole o seguinte código:

```javascript
// database.js

// 1. Importar a biblioteca do SQLite
const Database = require('better-sqlite3');

// 2. Criar/conectar ao banco de dados
// Se o arquivo não existir, ele será criado automaticamente
const db = new Database('produtos.db');

// 3. Criar a tabela de produtos (se não existir)
db.exec(`
  CREATE TABLE IF NOT EXISTS produtos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    preco REAL NOT NULL,
    quantidade INTEGER NOT NULL
  )
`);

console.log('✅ Banco de dados conectado e tabela criada!');

// 4. Exportar para usar em outros arquivos
module.exports = db;
```

### 2.2. Entendendo o código

**Linha por linha:**

| Código | O que faz |
|--------|-----------|
| `require('better-sqlite3')` | Importa a biblioteca SQLite |
| `new Database('produtos.db')` | Cria/abre o arquivo do banco |
| `CREATE TABLE IF NOT EXISTS` | Cria tabela só se ela não existir |
| `INTEGER PRIMARY KEY AUTOINCREMENT` | ID automático (1, 2, 3...) |
| `TEXT NOT NULL` | Campo de texto obrigatório |
| `REAL NOT NULL` | Número decimal obrigatório |
| `module.exports = db` | Permite usar `db` em outros arquivos |

### 2.3. Tipos de dados SQLite

| Tipo | Descrição | Exemplo |
|------|-----------|---------|
| `INTEGER` | Números inteiros | `1`, `100`, `-5` |
| `REAL` | Números decimais | `19.99`, `3.14` |
| `TEXT` | Texto | `"Notebook"`, `"Mouse"` |
| `BLOB` | Dados binários | Imagens, arquivos |

---

## ⚙️ Passo 3: Criar o Servidor Express

### 3.1. Criar o arquivo `server.js`

Crie um arquivo chamado `server.js` na raiz do projeto:

```javascript
// server.js

// 1. Importar dependências
const express = require('express');
const db = require('./database');

// 2. Criar aplicação Express
const app = express();
const PORT = 3000;

// 3. Middleware para processar JSON
app.use(express.json());

// 4. Rota de teste
app.get('/', (req, res) => {
  res.json({ mensagem: 'API de Produtos funcionando! 🚀' });
});

// 5. Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});
```

### 3.2. Testar o servidor

No terminal, execute:

```bash
node server.js
```

Você deve ver:

```
✅ Banco de dados conectado e tabela criada!
🚀 Servidor rodando em http://localhost:3000
```

Abra o navegador em `http://localhost:3000` e deve aparecer:

```json
{
  "mensagem": "API de Produtos funcionando! 🚀"
}
```

**Funcionou?** ✅ Vamos para o CRUD!

**Não funcionou?** ❌ Verifique se:
- O Node.js está instalado
- Você está na pasta correta (`api-produtos`)
- Os arquivos `database.js` e `server.js` existem

---

## ➕ Passo 4: CREATE - Criar Produtos

Agora vamos adicionar a primeira operação CRUD: **criar produtos**.

### 4.1. Adicionar a rota POST no `server.js`

Adicione este código **antes** da linha `app.listen()`:

```javascript
// CREATE - Criar novo produto
app.post('/produtos', (req, res) => {
  try {
    // 1. Pegar dados do corpo da requisição
    const { nome, preco, quantidade } = req.body;
    
    // 2. Validar dados básicos
    if (!nome || !preco || !quantidade) {
      return res.status(400).json({ 
        erro: 'Nome, preço e quantidade são obrigatórios' 
      });
    }
    
    // 3. Preparar o comando SQL
    const stmt = db.prepare(`
      INSERT INTO produtos (nome, preco, quantidade)
      VALUES (?, ?, ?)
    `);
    
    // 4. Executar o comando
    const resultado = stmt.run(nome, preco, quantidade);
    
    // 5. Retornar sucesso com o ID do novo produto
    res.status(201).json({
      mensagem: 'Produto criado com sucesso!',
      id: resultado.lastInsertRowid
    });
    
  } catch (erro) {
    console.error('Erro ao criar produto:', erro);
    res.status(500).json({ erro: 'Erro ao criar produto' });
  }
});
```

### 4.2. Entendendo o código

| Parte | O que faz |
|-------|-----------|
| `app.post('/produtos', ...)` | Define rota POST em `/produtos` |
| `req.body` | Dados enviados pelo cliente |
| `?` (placeholders) | Evita SQL Injection (segurança!) |
| `db.prepare(...)` | Prepara o comando SQL |
| `stmt.run(...)` | Executa o comando |
| `resultado.lastInsertRowid` | Retorna o ID do registro criado |
| `res.status(201)` | Código HTTP 201 = "Criado" |

### 4.3. Testar no Postman

1. **Reinicie o servidor:**
   - Pare o servidor (Ctrl+C no terminal)
   - Execute novamente: `node server.js`

2. **Abra o Postman**

3. **Configure a requisição:**
   - **Método:** `POST`
   - **URL:** `http://localhost:3000/produtos`
   - **Headers:** Adicione `Content-Type: application/json`
   - **Body:** Selecione "raw" e "JSON", depois cole:

```json
{
  "nome": "Notebook",
  "preco": 2500.00,
  "quantidade": 10
}
```

4. **Clique em "Send"**

**Resposta esperada:**

```json
{
  "mensagem": "Produto criado com sucesso!",
  "id": 1
}
```

✅ **Funcionou!** Agora tente criar mais produtos:

```json
{
  "nome": "Mouse",
  "preco": 45.90,
  "quantidade": 50
}
```

```json
{
  "nome": "Teclado Mecânico",
  "preco": 350.00,
  "quantidade": 20
}
```

---

## 📖 Passo 5: READ - Buscar Produtos

Agora vamos buscar os produtos que criamos!

### 5.1. Listar TODOS os produtos

Adicione no `server.js` (antes do `app.listen()`):

```javascript
// READ - Listar todos os produtos
app.get('/produtos', (req, res) => {
  try {
    // 1. Preparar comando SQL para buscar tudo
    const stmt = db.prepare('SELECT * FROM produtos');
    
    // 2. Executar e pegar todos os resultados
    const produtos = stmt.all();
    
    // 3. Retornar os produtos
    res.json({
      total: produtos.length,
      produtos: produtos
    });
    
  } catch (erro) {
    console.error('Erro ao listar produtos:', erro);
    res.status(500).json({ erro: 'Erro ao listar produtos' });
  }
});
```

**Testar no Postman:**
- Método: `GET`
- URL: `http://localhost:3000/produtos`

**Resposta esperada:**

```json
{
  "total": 3,
  "produtos": [
    {
      "id": 1,
      "nome": "Notebook",
      "preco": 2500,
      "quantidade": 10
    },
    {
      "id": 2,
      "nome": "Mouse",
      "preco": 45.9,
      "quantidade": 50
    },
    {
      "id": 3,
      "nome": "Teclado Mecânico",
      "preco": 350,
      "quantidade": 20
    }
  ]
}
```

### 5.2. Buscar produto por ID

Adicione no `server.js`:

```javascript
// READ - Buscar produto específico por ID
app.get('/produtos/:id', (req, res) => {
  try {
    // 1. Pegar o ID da URL
    const { id } = req.params;
    
    // 2. Preparar comando SQL
    const stmt = db.prepare('SELECT * FROM produtos WHERE id = ?');
    
    // 3. Executar e pegar um único resultado
    const produto = stmt.get(id);
    
    // 4. Verificar se encontrou
    if (!produto) {
      return res.status(404).json({ 
        erro: 'Produto não encontrado' 
      });
    }
    
    // 5. Retornar o produto
    res.json(produto);
    
  } catch (erro) {
    console.error('Erro ao buscar produto:', erro);
    res.status(500).json({ erro: 'Erro ao buscar produto' });
  }
});
```

**Testar no Postman:**
- Método: `GET`
- URL: `http://localhost:3000/produtos/1`

**Resposta esperada:**

```json
{
  "id": 1,
  "nome": "Notebook",
  "preco": 2500,
  "quantidade": 10
}
```

**Teste com ID inexistente:**
- URL: `http://localhost:3000/produtos/999`
- Resposta: `{ "erro": "Produto não encontrado" }` com status 404

### 5.3. Diferença entre `.all()` e `.get()`

| Método | O que retorna | Quando usar |
|--------|---------------|-------------|
| `.all()` | **Array** com todos os resultados | Listar vários itens |
| `.get()` | **Um objeto** ou `undefined` | Buscar um item específico |

---

## ✏️ Passo 6: UPDATE - Atualizar Produtos

Vamos permitir atualizar produtos existentes.

### 6.1. Adicionar rota PUT

Adicione no `server.js`:

```javascript
// UPDATE - Atualizar produto existente
app.put('/produtos/:id', (req, res) => {
  try {
    // 1. Pegar ID da URL e dados do body
    const { id } = req.params;
    const { nome, preco, quantidade } = req.body;
    
    // 2. Validar dados
    if (!nome || !preco || !quantidade) {
      return res.status(400).json({ 
        erro: 'Nome, preço e quantidade são obrigatórios' 
      });
    }
    
    // 3. Preparar comando SQL
    const stmt = db.prepare(`
      UPDATE produtos 
      SET nome = ?, preco = ?, quantidade = ?
      WHERE id = ?
    `);
    
    // 4. Executar
    const resultado = stmt.run(nome, preco, quantidade, id);
    
    // 5. Verificar se atualizou algo
    if (resultado.changes === 0) {
      return res.status(404).json({ 
        erro: 'Produto não encontrado' 
      });
    }
    
    // 6. Retornar sucesso
    res.json({ 
      mensagem: 'Produto atualizado com sucesso!',
      alteracoes: resultado.changes
    });
    
  } catch (erro) {
    console.error('Erro ao atualizar produto:', erro);
    res.status(500).json({ erro: 'Erro ao atualizar produto' });
  }
});
```

### 6.2. O que é `resultado.changes`?

```javascript
const resultado = stmt.run(nome, preco, quantidade, id);
console.log(resultado.changes);
// 1 → atualizou 1 linha (sucesso!)
// 0 → não atualizou nada (ID não existe)
```

**`changes`** = número de linhas afetadas pelo comando SQL

### 6.3. Testar no Postman

**Atualizar o produto ID 1:**

- Método: `PUT`
- URL: `http://localhost:3000/produtos/1`
- Body (JSON):

```json
{
  "nome": "Notebook Gamer",
  "preco": 3500.00,
  "quantidade": 5
}
```

**Resposta esperada:**

```json
{
  "mensagem": "Produto atualizado com sucesso!",
  "alteracoes": 1
}
```

**Verificar a mudança:**
- GET `http://localhost:3000/produtos/1`
- O produto deve estar com os novos valores!

---

## 🗑️ Passo 7: DELETE - Deletar Produtos

Última operação do CRUD: deletar produtos.

### 7.1. Adicionar rota DELETE

Adicione no `server.js`:

```javascript
// DELETE - Deletar produto
app.delete('/produtos/:id', (req, res) => {
  try {
    // 1. Pegar ID da URL
    const { id } = req.params;
    
    // 2. Preparar comando SQL
    const stmt = db.prepare('DELETE FROM produtos WHERE id = ?');
    
    // 3. Executar
    const resultado = stmt.run(id);
    
    // 4. Verificar se deletou algo
    if (resultado.changes === 0) {
      return res.status(404).json({ 
        erro: 'Produto não encontrado' 
      });
    }
    
    // 5. Retornar sucesso
    res.json({ 
      mensagem: 'Produto deletado com sucesso!',
      deletados: resultado.changes
    });
    
  } catch (erro) {
    console.error('Erro ao deletar produto:', erro);
    res.status(500).json({ erro: 'Erro ao deletar produto' });
  }
});
```

### 7.2. ⚠️ CUIDADO com DELETE!

```sql
-- ❌ PERIGO! Isso deleta TUDO!
DELETE FROM produtos;

-- ✅ CORRETO: Sempre use WHERE
DELETE FROM produtos WHERE id = 5;
```

**Sempre use WHERE** para especificar qual registro deletar!

### 7.3. Testar no Postman

**Deletar o produto ID 2:**

- Método: `DELETE`
- URL: `http://localhost:3000/produtos/2`

**Resposta esperada:**

```json
{
  "mensagem": "Produto deletado com sucesso!",
  "deletados": 1
}
```

**Verificar que sumiu:**
- GET `http://localhost:3000/produtos`
- O produto ID 2 não deve aparecer mais!

**Tentar deletar novamente:**
- DELETE `http://localhost:3000/produtos/2`
- Resposta: `{ "erro": "Produto não encontrado" }` com status 404

---

## 🧪 Testando a API

### Fluxo completo de testes

Siga esta ordem para testar tudo:

1. ✅ **POST** → Criar 3 produtos diferentes
2. ✅ **GET** `/produtos` → Listar todos
3. ✅ **GET** `/produtos/1` → Buscar produto específico
4. ✅ **PUT** `/produtos/1` → Atualizar o primeiro produto
5. ✅ **GET** `/produtos` → Verificar mudanças
6. ✅ **DELETE** `/produtos/2` → Deletar o segundo
7. ✅ **GET** `/produtos` → Confirmar que deletou

### Checklist da API Completa

**Backend:**
- [ ] Express configurado e rodando
- [ ] SQLite configurado
- [ ] Tabela criada com campos apropriados
- [ ] POST funcionando (criar registro)
- [ ] GET funcionando (listar todos)
- [ ] GET/:id funcionando (buscar um)
- [ ] PUT/:id funcionando (atualizar)
- [ ] DELETE/:id funcionando (deletar)
- [ ] Tratamento de erros implementado
- [ ] Validação de dados funcionando

---

## 📝 Código Completo

### `database.js` completo

```javascript
const Database = require('better-sqlite3');

const db = new Database('produtos.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS produtos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    preco REAL NOT NULL,
    quantidade INTEGER NOT NULL
  )
`);

console.log('✅ Banco de dados conectado e tabela criada!');

module.exports = db;
```

### `server.js` completo

```javascript
const express = require('express');
const db = require('./database');

const app = express();
const PORT = 3000;

app.use(express.json());

// ===== ROTAS =====

// Rota inicial
app.get('/', (req, res) => {
  res.json({ mensagem: 'API de Produtos funcionando! 🚀' });
});

// CREATE - Criar novo produto
app.post('/produtos', (req, res) => {
  try {
    const { nome, preco, quantidade } = req.body;
    
    if (!nome || !preco || !quantidade) {
      return res.status(400).json({ 
        erro: 'Nome, preço e quantidade são obrigatórios' 
      });
    }
    
    const stmt = db.prepare(`
      INSERT INTO produtos (nome, preco, quantidade)
      VALUES (?, ?, ?)
    `);
    
    const resultado = stmt.run(nome, preco, quantidade);
    
    res.status(201).json({
      mensagem: 'Produto criado com sucesso!',
      id: resultado.lastInsertRowid
    });
    
  } catch (erro) {
    console.error('Erro ao criar produto:', erro);
    res.status(500).json({ erro: 'Erro ao criar produto' });
  }
});

// READ - Listar todos os produtos
app.get('/produtos', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM produtos');
    const produtos = stmt.all();
    
    res.json({
      total: produtos.length,
      produtos: produtos
    });
    
  } catch (erro) {
    console.error('Erro ao listar produtos:', erro);
    res.status(500).json({ erro: 'Erro ao listar produtos' });
  }
});

// READ - Buscar produto por ID
app.get('/produtos/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    const stmt = db.prepare('SELECT * FROM produtos WHERE id = ?');
    const produto = stmt.get(id);
    
    if (!produto) {
      return res.status(404).json({ 
        erro: 'Produto não encontrado' 
      });
    }
    
    res.json(produto);
    
  } catch (erro) {
    console.error('Erro ao buscar produto:', erro);
    res.status(500).json({ erro: 'Erro ao buscar produto' });
  }
});

// UPDATE - Atualizar produto
app.put('/produtos/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { nome, preco, quantidade } = req.body;
    
    if (!nome || !preco || !quantidade) {
      return res.status(400).json({ 
        erro: 'Nome, preço e quantidade são obrigatórios' 
      });
    }
    
    const stmt = db.prepare(`
      UPDATE produtos 
      SET nome = ?, preco = ?, quantidade = ?
      WHERE id = ?
    `);
    
    const resultado = stmt.run(nome, preco, quantidade, id);
    
    if (resultado.changes === 0) {
      return res.status(404).json({ 
        erro: 'Produto não encontrado' 
      });
    }
    
    res.json({ 
      mensagem: 'Produto atualizado com sucesso!',
      alteracoes: resultado.changes
    });
    
  } catch (erro) {
    console.error('Erro ao atualizar produto:', erro);
    res.status(500).json({ erro: 'Erro ao atualizar produto' });
  }
});

// DELETE - Deletar produto
app.delete('/produtos/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    const stmt = db.prepare('DELETE FROM produtos WHERE id = ?');
    const resultado = stmt.run(id);
    
    if (resultado.changes === 0) {
      return res.status(404).json({ 
        erro: 'Produto não encontrado' 
      });
    }
    
    res.json({ 
      mensagem: 'Produto deletado com sucesso!',
      deletados: resultado.changes
    });
    
  } catch (erro) {
    console.error('Erro ao deletar produto:', erro);
    res.status(500).json({ erro: 'Erro ao deletar produto' });
  }
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});
```

---

## 🚀 Próximos Passos

### Tarefa para Casa

**Adapte este código para o SEU projeto final!**

Perguntas para responder:

1. **Que tipo de dados você quer guardar?**
   - Usuários? Tarefas? Posts? Receitas? Eventos?

2. **Quais campos sua tabela precisa?**
   - Nome? Descrição? Data? Status? Categoria?

3. **Quais validações são necessárias?**
   - Campos obrigatórios? Formato de email? Valores mínimos/máximos?

### Exemplo: Adaptando para um TODO List

Se você quer fazer um TODO List, mude:

**database.js:**
```javascript
db.exec(`
  CREATE TABLE IF NOT EXISTS tarefas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    descricao TEXT,
    concluida INTEGER DEFAULT 0,
    data_criacao TEXT DEFAULT (datetime('now', 'localtime'))
  )
`);
```

**server.js:**
```javascript
// Ajuste as rotas para trabalhar com 'tarefas' em vez de 'produtos'
app.post('/tarefas', (req, res) => {
  const { titulo, descricao } = req.body;
  // ... resto do código
});
```

### Próxima Aula

🎯 **Conectando Frontend com Backend!**

Na próxima aula, vamos:
- Conectar esta API com React
- Usar `fetch` para fazer requisições
- Criar formulários para criar/editar
- Exibir dados em listas
- Fazer um projeto fullstack completo!

---

## 📚 Recursos Úteis

### Documentação

- **better-sqlite3:** https://github.com/WiseLibs/better-sqlite3
- **Express.js:** https://expressjs.com/
- **SQL Tutorial:** https://www.sqlitetutorial.net/
- **HTTP Status Codes:** https://httpstatuses.com/

### Ferramentas

- **Postman:** https://www.postman.com/downloads/
- **Thunder Client:** Extensão do VS Code (busque "Thunder Client")
- **DB Browser for SQLite:** https://sqlitebrowser.org/ (para visualizar o banco)

### Comandos SQL Úteis

```sql
-- Ver todos os produtos
SELECT * FROM produtos;

-- Ver produtos com preço maior que 100
SELECT * FROM produtos WHERE preco > 100;

-- Contar quantos produtos tem
SELECT COUNT(*) FROM produtos;

-- Ver produtos ordenados por preço
SELECT * FROM produtos ORDER BY preco DESC;

-- Deletar TODOS os produtos (CUIDADO!)
DELETE FROM produtos;
```

### Status HTTP Importantes

| Código | Nome | Quando usar |
|--------|------|-------------|
| `200` | OK | Sucesso geral (GET, PUT, DELETE) |
| `201` | Created | Recurso criado (POST) |
| `400` | Bad Request | Dados inválidos enviados |
| `404` | Not Found | Recurso não encontrado |
| `500` | Internal Server Error | Erro no servidor |

### Métodos better-sqlite3

| Método | Uso | Retorno |
|--------|-----|---------|
| `db.prepare(sql)` | Prepara comando SQL | Statement |
| `stmt.run(params)` | Executa INSERT/UPDATE/DELETE | `{ changes, lastInsertRowid }` |
| `stmt.get(params)` | Executa SELECT (um) | Objeto ou `undefined` |
| `stmt.all(params)` | Executa SELECT (todos) | Array de objetos |

---

## 💡 Dicas Importantes

### Segurança: SQL Injection

❌ **NUNCA faça assim:**
```javascript
const sql = `INSERT INTO produtos VALUES ('${nome}')`;
```

✅ **SEMPRE use placeholders:**
```javascript
const stmt = db.prepare('INSERT INTO produtos VALUES (?)');
stmt.run(nome);
```

### Sempre Validar Dados

```javascript
// ✅ BOM
if (!nome || !preco || !quantidade) {
  return res.status(400).json({ erro: 'Dados obrigatórios' });
}

// ❌ RUIM - não valida nada
const stmt = db.prepare('INSERT ...');
stmt.run(nome, preco, quantidade); // E se algum for undefined?
```

### Sempre Usar Try-Catch

```javascript
// ✅ BOM
try {
  const resultado = stmt.run(nome, preco, quantidade);
  res.json({ id: resultado.lastInsertRowid });
} catch (erro) {
  console.error(erro);
  res.status(500).json({ erro: 'Erro no servidor' });
}
```

### Reiniciar Servidor Após Mudanças

Sempre que você modificar o código:

1. **Pare o servidor:** Ctrl+C no terminal
2. **Inicie novamente:** `node server.js`

💡 **Dica:** Instale `nodemon` para reiniciar automaticamente:

```bash
npm install -g nodemon
nodemon server.js
```

---

## ❓ Problemas Comuns

### "Cannot find module 'express'"

**Solução:** Instale as dependências:
```bash
npm install express better-sqlite3
```

### "Port 3000 is already in use"

**Solução:** Mude a porta ou mate o processo:
```javascript
const PORT = 3001; // Usar outra porta
```

### "produtos.db is locked"

**Solução:** Feche outros programas que estejam usando o banco (DB Browser, etc.)

### Dados não aparecem no Postman

**Checklist:**
- [ ] Servidor está rodando?
- [ ] URL está correta? (`http://localhost:3000/produtos`)
- [ ] Método HTTP correto? (GET, POST, PUT, DELETE)
- [ ] Body está no formato JSON? (para POST e PUT)
- [ ] Header `Content-Type: application/json` está configurado?

---

## 🎉 Parabéns!

Você aprendeu a:

✅ Criar um banco de dados SQLite  
✅ Implementar CRUD completo  
✅ Criar uma API REST funcional  
✅ Testar APIs com Postman  
✅ Trabalhar com persistência de dados  
