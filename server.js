const express = require('express');
const db = require('./database');

const app = express();
const PORT = 3000;

app.use(express.json());

// ===== ROTAS =====

// Rota inicial
app.get('/', (req, res) => {
  res.json({ mensagem: 'API de Produtos funcionando!' });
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