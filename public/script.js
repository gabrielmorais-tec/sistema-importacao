const socket = io();

let produtos = [];
let importacoes = [];

carregarProdutos();
carregarImportacoes();

async function carregarProdutos() {
  const res = await fetch("/produtos");
  if (res.ok) {
    produtos = await res.json();
    mostrarEstoque(); 
  } else {
    alert("Erro ao carregar produtos do servidor");
  }
}

async function carregarImportacoes() {
  const res = await fetch("/importacoes");
  importacoes = await res.json();

  const container = document.getElementById("listaImportacoes");
  if (container) {
    container.innerHTML = renderizarImportacoes(importacoes);
  }
}

function existeCodigo(codigo) {
  return produtos.some(p => p.codigo === codigo);
}

function mostrarEstoque() {
  document.getElementById("conteudo").innerHTML = `
    <input id="busca" placeholder="Buscar por código" oninput="filtrarEstoque()">
    <div class="actions">
      <button onclick="popupCadastro()">Cadastrar Produto</button>
      <button onclick="exportarSelecionados()">Exportar selecionados</button>
      <button onclick="document.getElementById('importFile').click()">Importar</button>
    </div>
    <div id="listaEstoque">
      ${renderizarProdutos(produtos)}
    </div>
  `;
}

function limparImportacoesAntigas() {
  const agora = new Date();
  importacoes = importacoes.filter(imp => {
    if (imp.status !== "Chegou para o cliente" || !imp.finalizadoEm) {
      return true;
    }
    const dataFinal = new Date(imp.finalizadoEm);
    const diffDias = (agora - dataFinal) / (1000 * 60 * 60 * 24);
    return diffDias < 30;
  });
}

function renderizarProdutos(lista) {
  return lista
    .map(
      (p, i) => `
      <div class="card">
        <input type="checkbox" class="selectProduto" data-codigo="${p.codigo}">
        <strong>${p.nome}</strong><br>
        Código: ${p.codigo}<br>
        <a href="${p.link}" target="_blank">Link de compra</a><br>
        ${p.foto ? `<img src="${p.foto}" width="120">` : ""}
        <div class="actions">
          <button class="secondary" onclick="editarProduto(${i})">Editar</button>
          <button class="danger" onclick="excluirProduto(${i})">Excluir</button>
        </div>
      </div>
    `
    )
    .join("");
}

function filtrarEstoque() {
  const termo = document.getElementById("busca").value.toLowerCase();
  const filtrados = produtos.filter(p => p.codigo.toLowerCase().includes(termo));
  document.getElementById("listaEstoque").innerHTML = renderizarProdutos(filtrados);
}

function popupCadastro() {
  document.getElementById("conteudo").innerHTML = `
    <div class="card">
      <h3>Novo Produto</h3>
      <input id="nome" placeholder="Nome do produto">
      <input id="codigo" placeholder="Código do produto">
      <input id="link" placeholder="Link de compra">
      <input id="foto" placeholder="URL da foto (opcional)">
      <div class="actions">
        <button onclick="cadastrar()">Cadastrar</button>
        <button class="secondary" onclick="mostrarEstoque()">Cancelar</button>
      </div>
    </div>
  `;
}

function cadastrar() {
  if (!nome.value || !codigo.value || !link.value) {
    alert("Preencha nome, código e link.");
    return;
  }

  if (existeCodigo(codigo.value)) {
    alert("Já existe um produto com esse código.");
    return;
  }

  const novoProduto = {
    nome: nome.value,
    codigo: codigo.value,
    link: link.value,
    foto: foto.value
  };

  fetch("/produtos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(novoProduto)
  })
    .then(res => {
      if (!res.ok) throw new Error(`Erro ao cadastrar produto: ${res.status}`);
      return res.json();
    })
    .then(data => {
    if (data.ok) {
  }
})
    .catch(err => {
      alert(err.message);
      console.error(err);
    });
}

function editarProduto(index) {
  const p = produtos[index];
  document.getElementById("conteudo").innerHTML = `
    <div class="card">
      <h3>Editar Produto</h3>
      <input id="nome" value="${p.nome}">
      <input id="codigo" value="${p.codigo}" disabled>
      <input id="link" value="${p.link}">
      <input id="foto" value="${p.foto || ""}">
      <div class="actions">
        <button onclick="salvarEdicao(${index})">Salvar</button>
        <button class="secondary" onclick="mostrarEstoque()">Cancelar</button>
      </div>
    </div>
  `;
}

function salvarEdicao(index) {
  const produtoAtualizado = {
    ...produtos[index],
    nome: nome.value,
    link: link.value,
    foto: foto.value
  };

  socket.emit("atualizarProduto", produtoAtualizado);

  mostrarEstoque();
}

function excluirProduto(index) {
  if (!confirm("Tem certeza que deseja excluir este produto?")) return;

  const codigoRemovido = produtos[index].codigo;

  socket.emit("produtoRemovido", codigoRemovido);

  produtos = produtos.filter(p => p.codigo !== codigoRemovido);
  mostrarEstoque();
}

function exportarSelecionados() {
  const checks = document.querySelectorAll(".selectProduto:checked");
  if (!checks.length) {
    alert("Selecione ao menos um produto para exportar.");
    return;
  }

  const selecionados = produtos.filter(p =>
    [...checks].some(c => c.dataset.codigo === p.codigo)
  );

  const blob = new Blob([JSON.stringify(selecionados, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "produtos.json";
  a.click();
}

function importarProdutos(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    const importados = JSON.parse(reader.result);

    importados.forEach(p => {
      if (!existeCodigo(p.codigo)) {
        socket.emit("novoProduto", p);
      }
    });
  };

  reader.readAsText(file);
}

function excluirImportacao(index) {
  const imp = importacoes[index];
  if (!imp || !imp.id) return;

  if (!confirm("Excluir esta importação?")) return;

  socket.emit("excluirImportacao", imp.id);
}

function mostrarCalculadora() {
  const agora = new Date();
  document.getElementById("conteudo").innerHTML = `
    <div class="card">
      <h3>Calculadora de Importação</h3>
      Valor do produto (¥): <input id="yuan" placeholder="Ex: 191">
      Cotação ¥ → R$: <input id="cotacao" value="1.21">
      Peso (gramas): <input id="peso" placeholder="Ex: 1220">
      Porcentagem de lucro (%): <input id="lucro" value="120">
      <button onclick="calcular()">Calcular</button>
      <h4 id="resultado"></h4>
      <h4 id="resultadoLucro"></h4>
    </div>
  `;
}

function calcular() {
  const produtoY = +yuan.value;
  const cot = +cotacao.value;
  const pesoG = +peso.value;
  const lucroPct = +lucro.value;

  if (produtoY <= 0 || cot <= 0 || pesoG <= 0 || lucroPct < 0) {
    alert("Valores inválidos.");
    return;
  }

  const valorProduto = produtoY / cot;

  let freteR;
  if (pesoG <= 1000) freteR = 100;
  else if (pesoG <= 1220) freteR = 157.85;
  else if (pesoG <= 3000) freteR = 200;
  else freteR = 300;

  const taxaAlfandega = pesoG <= 3000 ? 40 : 70;

  const taxaCartao = 0.0519;
  const taxaCartaoFixa = 0.35;
  const taxaParcelamento = 0.0776;
  const taxaImportacao = 50;
  const custoFixoOperacao = 15;

  let subtotal = valorProduto + freteR + taxaAlfandega + taxaImportacao + custoFixoOperacao;
  const taxaCartaoTotal = subtotal * taxaCartao + taxaCartaoFixa;
  const taxaParcelamentoTotal = subtotal * taxaParcelamento;
  const custoTotal = subtotal + taxaCartaoTotal + taxaParcelamentoTotal;

  const valorComLucro = custoTotal * (1 + lucroPct / 100);

  resultado.innerText = `Custo total: R$ ${custoTotal.toFixed(2)}`;
  resultadoLucro.innerText = `Preço com lucro (${lucroPct}%): R$ ${valorComLucro.toFixed(2)}`;
}

function mostrarImportacao() {
  const agora = new Date();
  const dataPadrao = agora.toISOString().split("T")[0];
  const horaPadrao = agora.toTimeString().slice(0, 5);

  document.getElementById("conteudo").innerHTML = `
    <div class="card">
      <h3>Nova Importação</h3>

      <label>Funcionário:</label>
      <select id="funcionario" class="styled-select">
        <option value="João">João</option>
        <option value="Gabriel">Gabriel</option>
      </select>

      <label>Código do produto:</label>
      <input id="codigoImportacao" placeholder="Digite o código" oninput="buscarProdutoImportacao()">

      <label>Nome do produto:</label>
      <input id="nomeImportacao" readonly>

      <label>Status:</label>
      <select id="statusImportacao" class="styled-select">
        <option value="A importar">A importar</option>
        <option value="Já importado">Já importado</option>
        <option value="Chegou no galpão">Chegou no galpão</option>
        <option value="Enviado para o Brasil">Enviado para o Brasil</option>
        <option value="Chegou para o cliente">Chegou para o cliente</option>
      </select>

      <label>Data:</label>
      <input type="date" id="dataImportacao" value="${dataPadrao}">

      <label>Hora:</label>
      <input type="time" id="horaImportacao" value="${horaPadrao}">

      <button onclick="adicionarImportacao()">Adicionar Importação</button>
    </div>

    <h3>Importações Registradas</h3>
    <div id="listaImportacoes">
      ${renderizarImportacoes(importacoes)}
    </div>

  `;
}

function buscarProdutoImportacao() {
  const codigo = document.getElementById("codigoImportacao").value;
  const produto = produtos.find(p => p.codigo.toLowerCase() === codigo.toLowerCase());
  document.getElementById("nomeImportacao").value = produto ? produto.nome : "";
}

function adicionarImportacao() {
  const imp = {
    funcionario: funcionario.value,
    codigo: codigoImportacao.value,
    nome: nomeImportacao.value,
    status: statusImportacao.value,
    dataHora: `${dataImportacao.value} ${horaImportacao.value}`,
    finalizadoEm: statusImportacao.value === "Chegou para o cliente"
      ? new Date().toISOString()
      : null
  };

  socket.emit("novaImportacao", imp);
}

function renderizarImportacoes(lista) {
  if (!lista.length) return "<p>Nenhuma importação registrada.</p>";

  return lista
    .map((imp, i) => {
      const avisoExclusao =
        imp.status === "Chegou para o cliente"
          ? `<div class="auto-delete">Este card será excluído automaticamente em 30 dias</div>`
          : "";

      return `
        <div class="card status-${imp.status.replaceAll(" ", "-")}">
          <strong>${imp.nome}</strong><br>
          Código: ${imp.codigo}<br>
          Funcionário: ${imp.funcionario}<br>
          Status:
          <select class="styled-select" onchange="alterarStatusImportacao(${i}, this.value)">
            ${["A importar", "Já importado", "Chegou no galpão", "Enviado para o Brasil", "Chegou para o cliente"]
              .map(s => `<option ${s === imp.status ? "selected" : ""}>${s}</option>`)
              .join("")}
          </select>
          <small>Data/Hora: ${imp.dataHora}</small>
          ${avisoExclusao}
          <div class="actions">
            <button class="secondary" onclick="editarImportacao(${i})">Editar</button>
            <button class="danger" onclick="excluirImportacao(${i})">Excluir</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function editarImportacao(index) {
  const imp = importacoes[index];

  document.getElementById("conteudo").innerHTML = `
    <div class="card">
      <h3>Editar Importação</h3>

      <label>Funcionário:</label>
      <select id="funcionario" class="styled-select">
        <option ${imp.funcionario === "João" ? "selected" : ""}>João</option>
        <option ${imp.funcionario === "Gabriel" ? "selected" : ""}>Gabriel</option>
      </select>

      <label>Código:</label>
      <input id="codigoImportacao" value="${imp.codigo}" oninput="buscarProdutoImportacao()">

      <label>Nome:</label>
      <input id="nomeImportacao" value="${imp.nome}" readonly>

      <label>Status:</label>
      <select id="statusImportacao" class="styled-select">
        ${["A importar", "Já importado", "Chegou no galpão", "Enviado para o Brasil", "Chegou para o cliente"]
          .map(s => `<option ${s === imp.status ? "selected" : ""}>${s}</option>`)
          .join("")}
      </select>

      <div class="actions">
        <button onclick="salvarEdicaoImportacao(${index})">Salvar</button>
        <button class="secondary" onclick="mostrarImportacao()">Cancelar</button>
      </div>
    </div>
  `;
}

function salvarEdicaoImportacao(index) {
  const imp = importacoes[index];

  socket.emit("atualizarImportacao", {
    id: imp.id,
    dados: {
      funcionario: funcionario.value,
      codigo: codigoImportacao.value,
      nome: nomeImportacao.value,
      status: statusImportacao.value
    }
  });
}

function alterarStatusImportacao(index, novoStatus) {
  const imp = importacoes[index];

  const dados = {
    status: novoStatus,
    finalizadoEm: novoStatus === "Chegou para o cliente"
      ? new Date().toISOString()
      : null
  };

  socket.emit("atualizarImportacao", {
    id: imp.id,
    dados
  });
}

socket.on("produtosAtualizados", lista => {
  produtos = lista;
  mostrarEstoque();
});


socket.on("importacoesAtualizadas", lista => {
  importacoes = lista;

  const container = document.getElementById("listaImportacoes");
  if (container) {
    container.innerHTML = renderizarImportacoes(importacoes);
  }
});