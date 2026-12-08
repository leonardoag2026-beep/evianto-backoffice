import { useQuery } from '@tanstack/react-query'
import financeiroService from '../../../api/services/financeiro.service'

export const FINANCEIRO_KEYS = {
  all: ['financeiro'] as const,
  overview: (period: string) => [...FINANCEIRO_KEYS.all, 'overview', period] as const,
  detalhado: (period: string) => [...FINANCEIRO_KEYS.all, 'detalhado', period] as const,
  comparativo: (period: string) => [...FINANCEIRO_KEYS.all, 'comparativo', period] as const,
}

export const useFinanceiroOverview = (period = '30d') => {
  return useQuery({
    queryKey: FINANCEIRO_KEYS.overview(period),
    queryFn: () => financeiroService.overview(period),
  })
}

export const useFinanceiroDetalhado = (period = '30d') => {
  return useQuery({
    queryKey: FINANCEIRO_KEYS.detalhado(period),
    queryFn: () => financeiroService.detalhado(period),
  })
}

export const useFinanceiroComparativo = (period = '30d') => {
  return useQuery({
    queryKey: FINANCEIRO_KEYS.comparativo(period),
    queryFn: () => financeiroService.comparativo(period),
  })
}
