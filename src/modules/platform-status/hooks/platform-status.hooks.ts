import { useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import platformStatusService from '../../../api/services/platform-status.service'
import type { PlatformStatusResponse } from '../../../api/services/platform-status.types'

export const PLATFORM_STATUS_KEYS = {
  all: ['platform-status'] as const,
  list: () => [...PLATFORM_STATUS_KEYS.all, 'list'] as const,
  detail: (name: string) => [...PLATFORM_STATUS_KEYS.all, name] as const,
}

// Último snapshot da API, salvo pra poder desenhar a tela (cards + gráfico)
// imediatamente num refresh do navegador, sem esperar a primeira resposta da rede.
const SNAPSHOT_STORAGE_KEY = 'platform-status-snapshot'

function loadSnapshotFromStorage(): PlatformStatusResponse | undefined {
  try {
    const raw = localStorage.getItem(SNAPSHOT_STORAGE_KEY)
    return raw ? (JSON.parse(raw) as PlatformStatusResponse) : undefined
  } catch {
    return undefined
  }
}

function saveSnapshotToStorage(data: PlatformStatusResponse) {
  try {
    localStorage.setItem(SNAPSHOT_STORAGE_KEY, JSON.stringify(data))
  } catch {
    // localStorage cheio/indisponível -- segue só com o que está em memória
  }
}

export const usePlatformStatus = () => {
  const query = useQuery({
    queryKey: PLATFORM_STATUS_KEYS.list(),
    queryFn: () => platformStatusService.getAll(),
    refetchInterval: 15000,
    refetchIntervalInBackground: true,
    // Usa o último snapshot salvo como dado inicial (isLoading já nasce false),
    // e marca como "desde sempre stale" (updatedAt=0) pra disparar um refetch
    // de verdade assim que montar e trocar pelos dados reais em seguida.
    initialData: loadSnapshotFromStorage,
    initialDataUpdatedAt: 0,
  })

  useEffect(() => {
    if (query.data) {
      saveSnapshotToStorage(query.data)
    }
  }, [query.data])

  return query
}

export interface HistoryPoint {
  timestamp: number
  latency: number | null
  status: 'online' | 'offline' | 'degraded'
}

// Histórico persistido no localStorage: sobrevive a navegação entre páginas,
// remontagem do componente e refresh do navegador -- não é mais perdido a cada clique.
const STORAGE_PREFIX = 'platform-status-history:'
// Retenção de 2h (folga confortável acima da 1h mínima pedida) e um teto de
// pontos como proteção extra contra o storage crescer sem limite.
const RETENTION_MS = 2 * 60 * 60 * 1000
const MAX_HISTORY_POINTS = 600

function loadHistoryFromStorage(name: string): HistoryPoint[] {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + name)
    if (!raw) return []
    const parsed = JSON.parse(raw) as HistoryPoint[]
    const cutoff = Date.now() - RETENTION_MS
    return parsed.filter((p) => p.timestamp >= cutoff)
  } catch {
    return []
  }
}

function saveHistoryToStorage(name: string, points: HistoryPoint[]) {
  try {
    localStorage.setItem(STORAGE_PREFIX + name, JSON.stringify(points))
  } catch {
    // localStorage cheio/indisponível -- segue só com o que está em memória
  }
}

/**
 * Mesma coisa que usePlatformStatus, mas também acumula uma janela "ao vivo"
 * de latência/status por plataforma, para alimentar os gráficos da aba de status.
 * O histórico é persistido em localStorage, então continua lá mesmo se o usuário
 * navegar para outra página (ex: analytics) e voltar, ou atualizar o navegador.
 */
export const usePlatformStatusHistory = () => {
  const query = usePlatformStatus()
  const historyRef = useRef<Record<string, HistoryPoint[]>>({})
  const [historyVersion, setHistoryVersion] = useState(0)

  useEffect(() => {
    const platforms = query.data?.platforms
    if (!platforms) return

    const cutoff = Date.now() - RETENTION_MS

    for (const platform of platforms) {
      const point: HistoryPoint = {
        timestamp: Date.now(),
        latency: platform.health.latency ?? null,
        status: platform.health.status,
      }
      const existing =
        historyRef.current[platform.name] ?? loadHistoryFromStorage(platform.name)
      const updated = [...existing, point]
        .filter((p) => p.timestamp >= cutoff)
        .slice(-MAX_HISTORY_POINTS)

      historyRef.current = {
        ...historyRef.current,
        [platform.name]: updated,
      }
      saveHistoryToStorage(platform.name, updated)
    }

    setHistoryVersion((v) => v + 1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query.data])

  return {
    ...query,
    history: historyRef.current,
    // exposto só pra deixar claro pro React que o histórico mudou; não precisa usar diretamente
    historyVersion,
  }
}
