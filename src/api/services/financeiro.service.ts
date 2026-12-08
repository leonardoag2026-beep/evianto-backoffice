import api from '../axiosInstance'

export interface FinanceiroOverview {
  period: string
  sales: { total: number; revenue_total: number; ticket_medio: number }
  tickets: { total: number; issued: number; revoked: number }
  dailyRevenue: { date: string; orders: number; revenue: number }[]
  recentOrders: { id: string; totalAmount: string; created_at: string; customer: string }[]
}

export interface FinanceiroDetalhado {
  period: string
  total: number
  orders: any[]
}

export interface FinanceiroComparativo {
  period: string
  current: { total: number; revenue: number }
  previous: { total: number; revenue: number }
  diff: { total: number; totalPct: string; revenue: number; revenuePct: string }
}

const financeiroService = {
  overview: async (period = '30d'): Promise<FinanceiroOverview> => {
    const res = await api.get('/backoffice/financeiro/overview', { params: { period } })
    return res.data
  },
  detalhado: async (period = '30d'): Promise<FinanceiroDetalhado> => {
    const res = await api.get('/backoffice/financeiro/detalhado', { params: { period } })
    return res.data
  },
  comparativo: async (period = '30d'): Promise<FinanceiroComparativo> => {
    const res = await api.get('/backoffice/financeiro/comparativo', { params: { period } })
    return res.data
  },
}

export default financeiroService
