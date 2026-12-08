# Evianto Backoffice — instalador para Windows (PowerShell)
#
#   ./setup.ps1            instala dependências e prepara o .env
#   ./setup.ps1 -Start     instala e sobe o painel em modo dev
#
# Se o PowerShell bloquear:
#   powershell -ExecutionPolicy Bypass -File .\setup.ps1

param([switch]$Start)

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

function Ok($m)    { Write-Host "OK  $m" -ForegroundColor Green }
function Aviso($m) { Write-Host "!   $m" -ForegroundColor Yellow }
function Erro($m)  { Write-Host "X   $m" -ForegroundColor Red }

# ---------- 1. Bun ----------
if (Get-Command bun -ErrorAction SilentlyContinue) {
  Ok "bun $(& bun --version)"
} else {
  Aviso "bun nao encontrado - instalando"
  try {
    Invoke-RestMethod https://bun.sh/install.ps1 | Invoke-Expression
  } catch {
    Erro "falha ao instalar o bun. Instale por https://bun.sh e rode de novo."
    exit 1
  }
  $env:Path = "$env:USERPROFILE\.bun\bin;$env:Path"
  if (-not (Get-Command bun -ErrorAction SilentlyContinue)) {
    Erro "bun instalado, mas fora do PATH. Abra um terminal novo."
    exit 1
  }
  Ok "bun instalado"
}

# ---------- 2. .env ----------
if (Test-Path ".env") {
  Ok ".env ja existe (mantido)"
} else {
  Copy-Item ".env.example" ".env"
  Ok ".env criado a partir de .env.example"
  Aviso "confirme VITE_BACKEND_URL - URL do Evianto Server (padrao http://localhost:3000)"
}

# ---------- 3. Dependencias ----------
Aviso "instalando dependencias (bun install)"
& bun install
if ($LASTEXITCODE -ne 0) { Erro "bun install falhou"; exit $LASTEXITCODE }
Ok "dependencias instaladas"

# ---------- 4. Backend no ar? ----------
$linha = (Select-String -Path ".env" -Pattern "^VITE_BACKEND_URL=" | Select-Object -First 1).Line
$backend = if ($linha) { $linha -replace "VITE_BACKEND_URL=","" } else { "http://localhost:3000" }
try {
  Invoke-WebRequest -Uri $backend -TimeoutSec 3 -UseBasicParsing | Out-Null
  Ok "backend respondendo em $backend"
} catch {
  Aviso "backend nao respondeu em $backend"
  Aviso "o painel abre, mas login e dados falham ate o Evianto Server subir"
}

Write-Host ""
Write-Host "Painel pronto." -ForegroundColor Green
Write-Host "  Backoffice ... http://localhost:5173"
Write-Host "  Backend ...... $backend"

if ($Start) {
  Write-Host ""
  Write-Host "subindo em modo dev (Ctrl+C encerra)"
  & bun run dev
} else {
  Write-Host ""
  Write-Host "para subir: bun run dev"
}
