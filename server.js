const fs = require("fs");
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");
const { randomUUID } = require("crypto");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = 3000;
const produtosPath = path.join(__dirname, "data", "produtos.json");
const importacaoPath = path.join(__dirname, "data", "importacao.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function lerImportacoes() {
  try {
    const dados = fs.readFileSync(importacaoPath, "utf8");
    return JSON.parse(dados);
  } catch {
    return [];
  }
}

function salvarImportacoes(importacoes) {
  fs.writeFileSync(importacaoPath, JSON.stringify(importacoes, null, 2));
}

function limparImportacoesAntigas() {
  const agora = new Date();
  let importacoes = lerImportacoes();

  importacoes = importacoes.filter(imp => {
    if (imp.status !== "Chegou para o cliente" || !imp.finalizadoEm) return true;
    const diff = (agora - new Date(imp.finalizadoEm)) / (1000 * 60 * 60 * 24);
    return diff < 30;
  });

  salvarImportacoes(importacoes);
  return importacoes;
}

function lerProdutos() {
  try {
    const dados = fs.readFileSync(produtosPath, "utf8");
    return JSON.parse(dados).filter(p => p && p.nome && p.codigo && p.link);
  } catch (err) {
    console.error("Erro ao ler produtos.json:", err);
    return [];
  }
}

function salvarProdutos(produtos) {
  fs.writeFileSync(produtosPath, JSON.stringify(produtos, null, 2));
}

app.get("/produtos", (req, res) => {
  const produtos = lerProdutos();
  res.json(produtos);
});

app.get("/importacoes", (req, res) => {
  const importacoes = limparImportacoesAntigas();
  res.json(importacoes);
});

app.post("/produtos", (req, res) => {
  const produto = req.body;
  if (!produto || !produto.nome || !produto.codigo || !produto.link) {
    return res.status(400).json({ erro: "Produto inválido" });
  }

  const produtos = lerProdutos();

  if (produtos.find(p => p.codigo === produto.codigo)) {
    return res.status(400).json({ erro: "Produto já existe" });
  }

  produtos.push(produto);
  salvarProdutos(produtos);

  io.emit("produtosAtualizados", produtos); 
  res.json({ ok: true });
});

io.on("connection", (socket) => {
  console.log("Cliente conectado:", socket.id);

socket.emit("importacoesAtualizadas", limparImportacoesAntigas());

socket.on("novaImportacao", (imp) => {
  const importacoes = lerImportacoes();

  const nova = {
    id: randomUUID(),
    criadoEm: new Date().toISOString(),
    ...imp
  };

  importacoes.push(nova);
  salvarImportacoes(importacoes);
  io.emit("importacoesAtualizadas", importacoes);
});

socket.on("atualizarImportacao", ({ id, dados }) => {
  const importacoes = lerImportacoes();

  const index = importacoes.findIndex(i => i.id === id);
  if (index === -1) {
    console.log("❌ Importação não encontrada:", id);
    return;
  }

  importacoes[index] = {
    ...importacoes[index],
    ...dados
  };

  salvarImportacoes(importacoes);
  io.emit("importacoesAtualizadas", importacoes);
});

socket.on("excluirImportacao", (id) => {
  let importacoes = lerImportacoes();

  importacoes = importacoes.filter(i => i.id !== id);

  salvarImportacoes(importacoes);
  io.emit("importacoesAtualizadas", importacoes);
});

  socket.on("novoProduto", (produto) => {
    if (!produto || !produto.nome || !produto.codigo || !produto.link) return;

    const produtos = lerProdutos();
    if (produtos.find(p => p.codigo === produto.codigo)) return;

    produtos.push(produto);
    salvarProdutos(produtos);
    io.emit("produtosAtualizados", produtos);
  });

  socket.on("atualizarProduto", (produtoAtualizado) => {
    if (!produtoAtualizado || !produtoAtualizado.codigo) return;

    const produtos = lerProdutos();
    const index = produtos.findIndex(p => p.codigo === produtoAtualizado.codigo);
    if (index !== -1) {
      produtos[index] = produtoAtualizado;
      salvarProdutos(produtos);
      io.emit("produtosAtualizados", produtos);
    }
  });

  socket.on("produtoRemovido", (codigo) => {
    if (!codigo) return;

    let produtos = lerProdutos();
    produtos = produtos.filter(p => p.codigo !== codigo);
    salvarProdutos(produtos);
    io.emit("produtosAtualizados", produtos);
  });
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

server.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
