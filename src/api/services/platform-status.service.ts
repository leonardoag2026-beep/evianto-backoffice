import api from '../axiosInstance'
import type { PlatformStatusResponse } from './platform-status.types'

export interface PlatformStatus {
  name: string
  label: string
  type: 'api' | 'database' | 'cache'
  health: {
    status: 'online' | 'offline' | 'degraded'
    latency?: number
    error?: string
    statusCode?: number
    pmId?: string
    name?: string
    node?: string
  }
}

const platformStatusService = {
  getAll: async (): Promise<PlatformStatusResponse> => {
    const response = await api.get<PlatformStatusResponse>(
      '/backoffice/platforms/status'
    )
    return response.data
  },

  getOne: async (name: string): Promise<PlatformStatus> => {
    const response = await api.get<PlatformStatus>(
      `/backoffice/platforms/status/${name}`
    )
    return response.data
  },
}

export default platformStatusService
