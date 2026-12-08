import api from '../axiosInstance'

export interface AnalyticsOverview {
  period: string
  platforms: {
    website: { pageviews: number }
    server: { apiCalls: number }
    bot: { interactions: number; sales: number; revenue: number }
    backoffice: { openConversations: number }
  }
}

export interface WebsiteAnalytics {
  period: string
  total: number
  uniques: number
  avgDurationMs: number
  daily: { date: string; count: number }[]
  topPages: { page: string; views: number; uniques: number }[]
  referrers: { source: string; count: number }[]
}

export interface ServerAnalytics {
  period: string
  totalApiCalls: number
  avgRpm: number
  avgLatencyMs: number
  p95LatencyMs: number
  sales: { total: number; revenue: number }
  tickets: number
  errors: { page: string; count: number }[]
}

export interface BotAnalytics {
  period: string
  totalInteractions: number
  conversations: number
  escalations: number
  daily: { date: string; total: number; from_customers: number; from_bot: number }[]
}

export interface BackofficeAnalytics {
  period: string
  agentMessages: number
  openConversations: number
  byStatus: { status: string; total: number }[]
}

const analyticsService = {
  overview: async (period = '7d'): Promise<AnalyticsOverview> => {
    const res = await api.get('/backoffice/analytics/overview', { params: { period } })
    return res.data
  },
  website: async (period = '7d'): Promise<WebsiteAnalytics> => {
    const res = await api.get('/backoffice/analytics/website', { params: { period } })
    return res.data
  },
  websiteSessions: async (period = '7d', params?: { limit?: number; offset?: number; ip?: string }): Promise<any> => {
    const res = await api.get('/backoffice/analytics/website/sessions', {
      params: { period, ...params },
    })
    return res.data
  },
  websiteSessionDetail: async (sessionId: string): Promise<any> => {
    const res = await api.get(`/backoffice/analytics/website/sessions/${sessionId}`)
    return res.data
  },
  websiteIps: async (period = '7d'): Promise<any> => {
    const res = await api.get('/backoffice/analytics/website/ips', { params: { period } })
    return res.data
  },
  server: async (period = '7d'): Promise<ServerAnalytics> => {
    const res = await api.get('/backoffice/analytics/server', { params: { period } })
    return res.data
  },
  serverIps: async (period = '7d'): Promise<any> => {
    const res = await api.get('/backoffice/analytics/server/ips', { params: { period } })
    return res.data
  },
  serverIpDetail: async (ip: string, period = '7d'): Promise<any> => {
    const res = await api.get(`/backoffice/analytics/server/ips/${encodeURIComponent(ip)}`, { params: { period } })
    return res.data
  },

  bot: async (period = '7d'): Promise<BotAnalytics> => {
    const res = await api.get('/backoffice/analytics/bot', { params: { period } })
    return res.data
  },
  backoffice: async (period = '7d'): Promise<BackofficeAnalytics> => {
    const res = await api.get('/backoffice/analytics/backoffice', { params: { period } })
    return res.data
  },
  postgres: async (period = '7d'): Promise<any> => {
    const res = await api.get('/backoffice/analytics/postgres', { params: { period } })
    return res.data
  },
  redis: async (period = '7d'): Promise<any> => {
    const res = await api.get('/backoffice/analytics/redis', { params: { period } })
    return res.data
  },
  evolution: async (period = '7d'): Promise<any> => {
    const res = await api.get('/backoffice/analytics/evolution', { params: { period } })
    return res.data
  },

  /** Erros da API (status >= 400) */
  errors: async (params: { period?: string; statusCode?: number; route?: string; limit?: number; offset?: number } = {}): Promise<any> => {
    const res = await api.get('/backoffice/analytics/errors', { params })
    return res.data
  },

  /** Detalhe de um erro específico */
  errorById: async (id: string): Promise<any> => {
    const res = await api.get(`/backoffice/analytics/errors/${id}`)
    return res.data
  },
}

export default analyticsService
