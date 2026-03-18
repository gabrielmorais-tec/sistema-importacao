## 🧩 Funcionalidades do Sistema

O sistema foi desenvolvido para auxiliar no controle de produtos e processos de importação, com foco em operações utilizando fornecedores da China.

Ele é dividido em três principais módulos:

### 📦 1. Gestão de Estoque

Permite o cadastro e organização de produtos de forma simples e visual.

**Funcionalidades:**

- Cadastro de produtos com:
  - Nome
  - Código único
  - Link de compra
  - URL de imagem (opcional)
- Exibição em formato de cards
- Visualização rápida dos produtos cadastrados
- Edição dos dados a qualquer momento

### 🔍 2. Busca de Produtos

Facilita a localização rápida de itens dentro do sistema.

**Funcionalidades:**

- Busca por código do produto
- Retorno rápido e direto
- Ideal para operações com grande volume de itens

### 💰 3. Cálculo de Preço (Importação)

Ferramenta para simular e calcular o custo final de produtos importados.

**Campos utilizados:**

- Valor do produto em Yuan (¥)
- Cotação da moeda (Yuan → Real)
- Peso do produto (em gramas)
- Margem de lucro (%)

**Regras aplicadas:**

- Conversão automática de moeda
- Cálculo baseado no peso do produto
- Ajuste de custo para produtos acima de 3kg

👉 Focado em cenários reais de importação da China

### 🚚 4. Gestão de Importações

Controle completo do processo de importação dos produtos.

**Funcionalidades:**

- Registro de importações com:
  - Responsável
  - Código do produto (com preenchimento automático do nome)
- Atualização de status do produto

**Status disponíveis:**

- A importar  
- Importado  
- Chegou no galpão  
- Enviado para o Brasil  
- Entregue ao cliente  

**Automação:**

- Produtos marcados como "Entregue ao cliente" são removidos automaticamente após 30 dias

**Outros recursos:**

- Edição completa das importações
- Controle visual em formato de lista/cards

## 🌍 Aplicação prática

O sistema foi desenvolvido para uso real em operações de importação, sendo compatível com plataformas como: CSSBUY e HUBBUY

Ele permite:

- Controle de produtos comprados no exterior
- Simulação de custos reais de importação
- Acompanhamento do processo logístico
- Organização de pedidos e clientes

## ⚠️ Observações

- O sistema depende de um servidor Node.js ativo para funcionamento
- Recomendado uso em ambiente controlado (local ou via VPN)
- Ideal para uso interno ou equipes pequenas

## 🧠 Objetivo

Permitir que múltiplos usuários acessem e utilizem o mesmo sistema em tempo real, sem necessidade de hospedagem em nuvem, utilizando apenas uma rede privada segura.

## 💡 Como funciona

O sistema roda localmente em um computador (servidor) utilizando Node.js.  
Para permitir o acesso remoto, é utilizada uma VPN (Virtual Private Network), que conecta todos os dispositivos em uma mesma rede privada.

Assim, qualquer usuário conectado à VPN consegue acessar o sistema como se estivesse na mesma rede local.

## ⚙️ Tecnologias utilizadas

- Node.js
- JavaScript
- VPN (ex: Tailscale)
- HTML / CSS (se houver interface)

## 🌐 Acesso ao sistema

### 📌 Requisitos obrigatórios

Para que o sistema funcione corretamente, TODOS os dispositivos devem:

- Estar com a VPN instalada (exemplo: Tailscale)
- Estar conectados **na mesma conta/perfil da VPN**
- Estar com a VPN ativa no momento do uso

👉 Isso inclui:
- O computador servidor (onde roda o Node.js)
- Todos os computadores clientes (usuários)

## 🔗 Exemplo de acesso

Após todos os dispositivos estarem conectados na VPN, o sistema pode ser acessado via navegador:

http://100.x.x.x:3000

👉 Onde:
- `100.x.x.x` = IP gerado pela VPN (no servidor)
- `3000` = porta onde o servidor Node.js está rodando

## 🖥️ Executando o projeto

### 1. Instalar dependências

`bash
`npm install
`node server.js

## 🔐 Sobre a VPN

A VPN utilizada (como o Tailscale) cria uma rede privada entre os dispositivos, permitindo:

- Comunicação segura entre máquinas
- Acesso remoto sem exposição pública na internet
- Simplicidade na configuração

⚠️ Importante:
Todos os usuários precisam estar logados na mesma conta da VPN, caso contrário não terão acesso ao sistema.

## 🔥 Diferenciais do projeto

- Acesso remoto sem necessidade de hospedagem em cloud
- Comunicação segura via rede privada
- Simples de configurar e utilizar
- Permite uso simultâneo (multiusuário)
- Baixo custo (infraestrutura local)

## 🚧 Em desenvolvimento

Uma nova versão do sistema está sendo planejada e será adicionada nos próximos commits, com melhorias como:

- Interface mais moderna
- Melhor experiência de usuário
- Possível autenticação de usuários
- Integração com banco de dados
- Possível deploy em nuvem (sem dependência de VPN)

## 🤝 Colaboração

Aberto a melhorias, ideias e parcerias.
