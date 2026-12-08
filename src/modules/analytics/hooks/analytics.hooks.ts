import { useQuery } from '@tanstack/react-query'
import analyticsService from '../../../api/services/analytics.service'

export const ANALYTICS_KEYS = {
  all: ['analytics'] as const,
  overview: (period: string) => [...ANALYTICS_KEYS.all, 'overview', period] as const,
  website: (period: string) => [...ANALYTICS_KEYS.all, 'website', period] as const,
  server: (period: string) => [...ANALYTICS_KEYS.all, 'server', period] as const,
  bot: (period: string) => [...ANALYTICS_KEYS.all, 'bot', period] as const,
  backoffice: (period: string) => [...ANALYTICS_KEYS.all, 'backoffice', period] as const,
}

export const useAnalyticsOverview = (period = '7d') => {
  return useQuery({
    queryKey: ANALYTICS_KEYS.overview(period),
    queryFn: () => analyticsService.overview(period),
    refetchInterval: 30000,
  })
}

export const useWebsiteAnalytics = (period = '7d') => {
  return useQuery({
    queryKey: ANALYTICS_KEYS.website(period),
    queryFn: () => analyticsService.website(period),
  })
}

export const useWebsiteSessions = (period = '7d', filter?: { ip?: string }) => {
  return useQuery({
    queryKey: [...ANALYTICS_KEYS.website(period), 'sessions', filter?.ip || 'all'],
    queryFn: () => analyticsService.websiteSessions(period, filter),
  })
}

export const useWebsiteSessionDetail = (sessionId: string) => {
  return useQuery({
    queryKey: [...ANALYTICS_KEYS.all, 'website', 'session', sessionId],
    queryFn: () => analyticsService.websiteSessionDetail(sessionId),
    enabled: !!sessionId,
  })
}

export const useWebsiteIps = (period = '7d') => {
  return useQuery({
    queryKey: [...ANALYTICS_KEYS.website(period), 'ips'],
    queryFn: () => analyticsService.websiteIps(period),
  })
}

export const useServerAnalytics = (period = '7d') => {
  return useQuery({
    queryKey: ANALYTICS_KEYS.server(period),
    queryFn: () => analyticsService.server(period),
  })
}

export const useServerIps = (period = '7d') => {
  return useQuery({
    queryKey: [...ANALYTICS_KEYS.server(period), 'ips'],
    queryFn: () => analyticsService.serverIps(period),
  })
}

export const useServerIpDetail = (ip: string, period = '7d') => {
  return useQuery({
    queryKey: [...ANALYTICS_KEYS.all, 'server', 'ip', ip, period],
    queryFn: () => analyticsService.serverIpDetail(ip, period),
    enabled: !!ip,
  })
}

export const useBotAnalytics = (period = '7d') => {
  return useQuery({
    queryKey: ANALYTICS_KEYS.bot(period),
    queryFn: () => analyticsService.bot(period),
  })
}

export const useBackofficeAnalytics = (period = '7d') => {
  return useQuery({
    queryKey: ANALYTICS_KEYS.backoffice(period),
    queryFn: () => analyticsService.backoffice(period),
  })
}

export const usePostgresAnalytics = (period = '7d') => {
  return useQuery({
    queryKey: ANALYTICS_KEYS.backoffice(period + '_pg'),
    queryFn: () => analyticsService.postgres(period),
  })
}

export const useRedisAnalytics = (period = '7d') => {
  return useQuery({
    queryKey: ANALYTICS_KEYS.backoffice(period + '_redis'),
    queryFn: () => analyticsService.redis(period),
  })
}

export const useEvolutionAnalytics = (period = '7d') => {
  return useQuery({
    queryKey: ANALYTICS_KEYS.backoffice(period + '_evo'),
    queryFn: () => analyticsService.evolution(period),
  })
}

export const useAnalyticsErrors = (params: { period?: string; statusCode?: number; route?: string; limit?: number; offset?: number } = {}) => {
  return useQuery({
    queryKey: [...ANALYTICS_KEYS.all, 'errors', params],
    queryFn: () => analyticsService.errors(params),
    refetchInterval: 30000,
  })
}

export const useAnalyticsErrorById = (id: string | undefined) => {
  return useQuery({
    queryKey: [...ANALYTICS_KEYS.all, 'error', id],
    queryFn: () => analyticsService.errorById(id!),
    enabled: !!id,
  })
}
