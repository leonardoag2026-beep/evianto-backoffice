# Evianto Backoffice

Painel administrativo da plataforma **Evianto** — o CRM que a equipe usa para operar os
eventos: criar e editar eventos, locais e performers, acompanhar pedidos e pagamentos,
gerenciar usuários do painel e disparar e-mails.

> Este é o repositório da **interface administrativa**. Ela não tem banco próprio: consome
> a API do **[evianto-server](https://github.com/leonardoag2026-beep/evianto-server)**, que precisa
> estar rodando — a integração entre os dois está descrita em
> [Integração com o server](#integração-com-o-server).

---

## Stack

| Camada | Tecnologia |
|---|---|
| UI | React 19 + TypeScript |
| Build / dev server | Vite |
| Estilo | Emotion (CSS-in-JS) |
| Estado e dados | TanStack Query + Axios |
| Formulários | React Hook Form + Zod |
| Editor de texto | Lexical |
| Animações | Framer Motion |
| Servidor de produção | Express (serve o build estático) |

---

## O que dá para fazer no painel

| Área | Módulo | Para que serve |
|---|---|---|
| Eventos | `events-manager` | Criar, editar e publicar eventos e sessões |
| Locais | `location-manager` | Casas de show, endereços e mapas de assentos |
| Artistas | `performer-manager` | Line-up vinculado aos eventos |
| Pedidos | `orders-manager` | Funil de pedidos, status de pagamento e reembolso |
| Financeiro | `financeiro` | Repasses, taxas e conciliação |
| Clientes | `customer-service` | Atendimento e histórico do comprador |
| Usuários | `user-manager`, `backoffice-user-manager` | Contas do painel e permissões |
| E-mail | `email-manager` | Caixas e disparos institucionais |
| Tarefas | `task-manager` | Fila operacional interna |
| Analytics | `analytics` | Métricas de venda e tráfego |
| Status | `platform-status` | Saúde dos serviços |

---

## Rodando

### Requisitos

- [Bun](https://bun.sh) 1.2+
- O **[evianto-server](https://github.com/leonardoag2026-beep/evianto-server)** rodando (padrão:
  `http://localhost:3000`)

### Um comando

```bash
git clone https://github.com/leonardoag2026-beep/evianto-backoffice.git
cd evianto-backoffice
./setup.sh --start
```

No Windows, em PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File .\setup.ps1 -Start
```

O `setup` instala o Bun se faltar, cria o `.env` a partir do `.env.example`, roda
`bun install`, confere se o backend está respondendo e (opcional) sobe o Vite.

### Manual

```bash
cp .env.example .env     # ajuste VITE_BACKEND_URL se o servidor não estiver em :3000
bun install
bun run dev              # http://localhost:5173
```

Build de produção: `bun run prod` gera o estático em `dist/`, e `bun run serve:prod` serve
esse build com o Express de `server/index.ts`.

---

## Variáveis de ambiente

| Variável | Para que serve |
|---|---|
| `VITE_BACKEND_URL` | URL da API do Evianto Server (usada em dev e produção) |
| `VITE_BACKEND_DEVELOPMENT_URL` | Alternativa para dev, quando `VITE_BACKEND_URL` não existe |
| `VITE_BACKEND_PRODUCTION_URL` | Alternativa para produção |
| `VITE_APP_NAME` / `VITE_APP_VERSION` | Nome e versão exibidos na interface |
| `PORT` | Porta do servidor Express que serve o build |

Tudo que começa com `VITE_` vai para o bundle do navegador — nenhum segredo deve morar ali.
O `.env` real não entra no repositório.

---

## Integração com o server

O contrato entre os dois repositórios é HTTP puro:

- **Login.** `POST /backoffice/auth/login` com `{ email, password }`. O servidor responde
  com um JWT em cookie `HttpOnly`, e o Axios do painel está configurado com
  `withCredentials: true`, então todas as chamadas seguintes carregam o cookie sozinho.
- **Sessão.** Quem valida o token é o módulo `backoffice_auth` do servidor a cada request.
  O segredo (`BACKOFFICE_JWT_SECRET`) vive só no lado do servidor.
- **CORS.** O servidor libera apenas as origens em `ALLOWED_ORIGINS` — por padrão, as
  portas do Vite (`5173`/`5174`) em desenvolvimento.
- **Dados.** Cada tela do painel é uma chamada a um módulo do servidor: `events`,
  `customer_order`, `financeiro`, `platform_status`, `backoffice_email`, `backoffice_tasks`.

Rodando os dois localmente: servidor em `localhost:3000`, painel em `localhost:5173`, com
`VITE_BACKEND_URL=http://localhost:3000` no `.env` do painel.

---

## Estrutura

```
src/
├── api/            # cliente Axios e serviços por domínio
├── modules/        # uma pasta por área do painel (eventos, pedidos, financeiro, …)
├── pages/          # rotas e páginas
├── components/     # componentes reutilizáveis
├── shared/         # hooks, utils, tipos
└── styles/         # tokens e estilos globais
```

---

## Licença

Uso educacional e de portfólio. Código de autoria própria; marcas e conteúdo de exemplo não
fazem parte da licença.
