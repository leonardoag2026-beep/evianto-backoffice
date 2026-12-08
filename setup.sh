#!/usr/bin/env bash
# Evianto Backoffice — instalador e inicializador multiplataforma.
#
#   ./setup.sh             instala dependências e prepara o .env
#   ./setup.sh --start     instala e sobe o painel em modo dev
#
# Funciona em Linux, macOS, WSL e Git Bash. No Windows nativo use setup.ps1.

set -euo pipefail
cd "$(dirname "$0")"

VERDE=$'\033[0;32m'; AMARELO=$'\033[0;33m'; VERMELHO=$'\033[0;31m'; FIM=$'\033[0m'
ok()   { printf '%s✓%s %s\n' "$VERDE" "$FIM" "$*"; }
aviso(){ printf '%s!%s %s\n' "$AMARELO" "$FIM" "$*"; }
erro() { printf '%s✗%s %s\n' "$VERMELHO" "$FIM" "$*" >&2; }

INICIAR=0
for arg in "$@"; do
  case "$arg" in
    --start) INICIAR=1 ;;
    -h|--help) sed -n '2,9p' "$0"; exit 0 ;;
    *) erro "argumento desconhecido: $arg"; exit 1 ;;
  esac
done

# ---------- 1. Bun ----------
if command -v bun >/dev/null 2>&1; then
  ok "bun $(bun --version)"
else
  aviso "bun não encontrado — instalando"
  if command -v curl >/dev/null 2>&1; then
    curl -fsSL https://bun.sh/install | bash
  elif command -v wget >/dev/null 2>&1; then
    wget -qO- https://bun.sh/install | bash
  else
    erro "sem curl nem wget. Instale o Bun: https://bun.sh"
    exit 1
  fi
  export BUN_INSTALL="${BUN_INSTALL:-$HOME/.bun}"
  export PATH="$BUN_INSTALL/bin:$PATH"
  command -v bun >/dev/null 2>&1 || { erro "bun instalado mas fora do PATH: export PATH=\"\$HOME/.bun/bin:\$PATH\""; exit 1; }
  ok "bun instalado"
fi

# ---------- 2. .env ----------
if [ -f .env ]; then
  ok ".env já existe (mantido)"
else
  cp .env.example .env
  ok ".env criado a partir de .env.example"
  aviso "confirme VITE_BACKEND_URL — é a URL do Evianto Server (padrão http://localhost:3000)"
fi

# ---------- 3. Dependências ----------
aviso "instalando dependências (bun install)"
bun install
ok "dependências instaladas"

# ---------- 4. Backend no ar? ----------
BACKEND="$(grep -E '^VITE_BACKEND_URL=' .env 2>/dev/null | cut -d= -f2 | head -1)"
BACKEND="${BACKEND:-http://localhost:3000}"
if command -v curl >/dev/null 2>&1; then
  if curl -fsS -o /dev/null --max-time 3 "$BACKEND/health" 2>/dev/null \
     || curl -fsS -o /dev/null --max-time 3 "$BACKEND" 2>/dev/null; then
    ok "backend respondendo em $BACKEND"
  else
    aviso "backend não respondeu em $BACKEND"
    aviso "o painel abre, mas login e dados vão falhar até o Evianto Server subir"
  fi
fi

printf '\n%sPainel pronto.%s\n' "$VERDE" "$FIM"
printf '  Backoffice ... http://localhost:5173\n'
printf '  Backend ...... %s\n' "$BACKEND"

if [ "$INICIAR" -eq 1 ]; then
  printf '\nsubindo em modo dev (Ctrl+C encerra)\n'
  exec bun run dev
fi
printf '\npara subir: bun run dev\n'
