# COMPIA EDITORA

Plataforma web de **e-commerce para uma editora** acadêmica de livros técnicos da área de Computação. O projeto é um trabalho acadêmico da disciplina **PWEB da UFCG**.

Cada título pode ser adquirido em E-book, Impresso ou Kit (E-book + Físico), com **carrinho de compras**, cálculo de **frete**, **simulação de pagamento** (cartão/PIX) e **painel administrativo**.

---

## Stack Tecnológica

| Camada | Tecnologia |
|---|---|
| Frontend | React 19 + Vite |
| Roteamento | React Router DOM v7 |
| Requisições HTTP | Axios |
| Backend (mock) | JSON Server |
| Integrações | ViaCEP, SuperFrete |
| Lint | ESLint |

---

## Acesse o site em

https://compia-editora-web.vercel.app/

## Como rodar o projeto

### 1. Instalar as dependências

```bash
npm install
```

### 2. Subir o backend mock (JSON Server)

O projeto usa um banco em `db.json` servido pelo JSON Server na porta **3001**:

```bash
npx json-server db.json --port 3001
```

> O servidor expõe os recursos `products`, `orders` e `logs`. Se ele estiver fora do ar, o frontend funciona em modo **offline/fallback**, usando dados locais salvos no `localStorage`.

O frontend lê a URL do backend da variável de ambiente `VITE_API_URL`. Em desenvolvimento, se ela não estiver definida, o fallback é `http://localhost:3001`. Para apontar para outro backend, crie um arquivo `.env` na raiz:

```bash
VITE_API_URL=http://localhost:3001
```

### 3. Iniciar o frontend (dev)

```bash
npm run dev
```

Acesse o endereço exibido pelo Vite (por padrão `http://localhost:5173`).

### 4. Build de produção

```bash
npm run build
```

---

## Publicação

### Backend (JSON Server) em um serviço gratuito

O site publicado precisa de uma URL pública para o JSON Server — localhost não funciona no deploy. Hospede o `db.json` em um serviço como **Render** ou **Railway**:

1. Suba este repositório no serviço escolhido com o comando `npx json-server db.json --port 3001` (ou `json-server db.json` em alguns planos) e defina a porta padrão do provedor.
2. Anote a URL pública gerada, ex.: `https://compia-api.onrender.com`.
3. No painel da **Vercel**, adicione a variável de ambiente `VITE_API_URL` com essa URL (Settings → Environment Variables → Production).

> O arquivo `vercel.json` já inclui o rewrite de SPA, então rotas internas como `/login`, `/carrinho` e `/admin` funcionam em acesso direto e ao recarregar a página — sem isso, a Vercel retornaria 404.

### Deploy do frontend (Vercel)

```bash
vercel
```

---

## Perfis de teste

O login é simulado (sem senha real) e identifica o usuário pelo e-mail. Use os atalhos disponíveis na tela de login:

| Perfil | E-mail | Permissões |
|---|---|---|
| **Cliente Comprador** | `cliente@email.com` | Navega, compra e acompanha pedidos |
| **Vendedor Comercial** | `vendedor@compia.com` | Acesso ao painel admin (produtos) |
| **Editor de Conteúdo** | `editor@compia.com` | Acesso ao painel admin (produtos) |
| **Administrador Geral** | `admin@compia.com` | Painel completo (produtos + logs) |

Novos usuários podem se cadastrar na página `/signup` — contas criadas sempre assumem o perfil **cliente**.

---

## Rotas da aplicação

| Rota | Descrição | Acesso |
|---|---|---|
| `/` | Catálogo com busca, filtros por categoria e ordenação | Logado |
| `/produto/:id` | Detalhes do livro, seleção de formato e preço | Logado |
| `/carrinho` | Carrinho, quantidade, cálculo de frete | Logado |
| `/pagamento` | Checkout com simulação de cartão e PIX | Logado |
| `/minha-conta` | Dados pessoais e histórico de pedidos | admin, editor, vendedor, cliente |
| `/admin` | Painel de administração (produtos e logs) | admin, editor, vendedor |
| `/login` e `/signup` | Autenticação e cadastro | Público |

Qualquer rota não autenticada redireciona para `/login`; rotas com perfil não autorizado redirecionam para a home.

---

## Funcionalidades

### Autenticação
- Login por e-mail com **4 perfis de teste** e cadastro de novos clientes.
- Sessão persistida no `localStorage` (`compia_user`), com rotas protegidas por perfil.

### Catálogo e Carrinho
- Busca por texto, filtro por categoria e ordenação (avaliação, preço, título).
- Adição ao carrinho por formato (e-book, impresso, kit) com controle de estoque.
- Carrinho persistido no `localStorage` (`compia_cart`).

### Frete
- Duas modalidades: **Retirada em Campina Grande** (grátis) ou **Frete** por CEP.
- Cálculo via **ViaCEP** (endereço) + **SuperFrete** (cotação PAC/SEDEX), com **tabela local de fallback** por faixa de CEP baseada na distância de Campina Grande-PB.
- Para usar a cotação real, defina a variável de ambiente `VITE_SUPERFRETE_TOKEN`.

### Pagamento (simulado)
- **Cartão de crédito**: validação de número (16 dígitos), validade (MM/AA) e CVV, com seleção de parcelas.
- **PIX**: QR Code e chave copia-e-cola (simulados).
- Ao confirmar, gera um pedido, registra o evento e disponibiliza download simulado dos e-books.

### Painel Administrativo
- **Produtos**: criar, editar, remover e listar o catálogo (com fallback offline).
- **Logs de atividade** (somente admin): consulta, busca, filtro por tipo e limpeza de registros.

### Logs de atividade
- Eventos de autenticação, pedidos, pagamentos e produtos.
- Gravados no `localStorage` (`compia_logs`) e sincronizados com o JSON Server (`/logs`), com mesclagem e ordenação por data.

### Histórico de pedidos
- Pedidos listados com status (Processando, Em Trânsito, Entregue), itens expandíveis, subtotal, frete e total.

---

## Integrações externas

- **ViaCEP** — `https://viacep.com.br` — resolução de CEP para endereço e UF.
- **SuperFrete** — `https://developers.superfrete.com` — cotação real de PAC/SEDEX (opcional, via `VITE_SUPERFRETE_TOKEN`).

Caso as APIs fiquem indisponíveis, o sistema degrada graciosamente para dados locais, mantendo a aplicação utilizável.

---

Projeto acadêmico **PWEB da UFCG**. © COMPIA Editora.
