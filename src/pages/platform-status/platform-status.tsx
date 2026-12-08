import React from 'react'
import { css } from '@emotion/css'
import { useNavigate } from 'react-router-dom'
import { usePlatformStatusHistory, type HistoryPoint } from '../../modules/platform-status/hooks/platform-status.hooks'
import type { PlatformStatus } from '../../api/services/platform-status.service'
import { FiServer, FiDatabase, FiActivity } from 'react-icons/fi'
import { SiRedis } from 'react-icons/si'
import { BsWhatsapp } from 'react-icons/bs'
import { HiOutlineGlobeAlt } from 'react-icons/hi2'
import { MdBusinessCenter } from 'react-icons/md'
import { StatusLineChart } from './status-sparkline'

const styles = {
  page: css`
    display: flex;
    flex-direction: column;
    height: 100%;
    padding: 1.5rem;
    box-sizing: border-box;
    overflow-y: auto;
    background-color: var(--neutral-50);
  `,
  header: css`
    margin-bottom: 1.5rem;
  `,
  title: css`
    font-size: 1.5rem;
    font-weight: 700;
    color: var(--neutral-800);
    margin: 0;
  `,
  subtitle: css`
    font-size: 0.85rem;
    color: var(--neutral-400);
    margin-top: 0.25rem;
  `,
  grid: css`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 1rem;
  `,
  card: css`
    background: white;
    border: 1px solid var(--neutral-100);
    border-radius: 1rem;
    padding: 1.25rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
    transition: box-shadow 0.2s ease;
    &:hover {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    }
  `,
  cardTop: css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 1rem;
  `,
  cardLeft: css`
    display: flex;
    align-items: center;
    gap: 0.75rem;
  `,
  icon: css`
    width: 2.5rem;
    height: 2.5rem;
    border-radius: 0.75rem;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.25rem;
    flex-shrink: 0;
  `,
  cardTitle: css`
    font-size: 0.95rem;
    font-weight: 600;
    color: var(--neutral-700);
  `,
  cardSubtitle: css`
    font-size: 0.75rem;
    color: var(--neutral-400);
    text-transform: capitalize;
  `,
  badge: css`
    padding: 0.25rem 0.65rem;
    border-radius: 9999px;
    font-size: 0.7rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.03em;
  `,
  badgeOnline: css`
    background-color: #d1fae5;
    color: #065f46;
  `,
  badgeDegraded: css`
    background-color: #fef3c7;
    color: #92400e;
  `,
  badgeOffline: css`
    background-color: #fee2e2;
    color: #991b1b;
  `,
  details: css`
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  `,
  detailRow: css`
    display: flex;
    justify-content: space-between;
    font-size: 0.8rem;
  `,
  detailLabel: css`
    color: var(--neutral-400);
  `,
  detailValue: css`
    color: var(--neutral-600);
    font-weight: 500;
  `,
  errorText: css`
    color: #dc2626;
    font-size: 0.75rem;
    margin-top: 0.5rem;
    padding: 0.5rem;
    background: #fef2f2;
    border-radius: 0.5rem;
    word-break: break-word;
  `,
  loading: css`
    display: flex;
    align-items: center;
    justify-content: center;
    height: 300px;
    color: var(--neutral-300);
    font-size: 0.9rem;
  `,
  chartWrap: css`
    margin-top: 0.75rem;
    padding-top: 0.75rem;
    border-top: 1px solid var(--neutral-100);
  `,
  chartLabel: css`
    display: flex;
    justify-content: space-between;
    font-size: 0.65rem;
    color: var(--neutral-300);
    text-transform: uppercase;
    letter-spacing: 0.03em;
    margin-bottom: 0.25rem;
  `,
}

const iconMap: Record<string, { icon: React.ReactNode; bg: string }> = {
  server: { icon: <FiServer />, bg: '#6366f1' },
  postgres: { icon: <FiDatabase />, bg: '#336791' },
  redis: { icon: <SiRedis />, bg: '#dc2626' },
  website: { icon: <HiOutlineGlobeAlt />, bg: '#059669' },
  bot: { icon: <BsWhatsapp />, bg: '#25D366' },
  backoffice: { icon: <MdBusinessCenter />, bg: '#f59e0b' },
  evolution: { icon: <FiActivity />, bg: '#8b5cf6' },
}

function formatLatency(ms?: number): string {
  if (ms === undefined || ms === null) return '-'
  if (ms < 1000) return `${ms}ms`
  return `${(ms / 1000).toFixed(1)}s`
}

function PlatformCard({ platform, history }: { platform: PlatformStatus; history: HistoryPoint[] }) {
  const { health } = platform
  const iconDef = iconMap[platform.name] || { icon: <FiServer />, bg: '#6366f1' }
  const navigate = useNavigate()

  const hasAnalytics = ['server', 'website', 'bot', 'backoffice', 'postgres', 'redis', 'evolution'].includes(platform.name)

  const badgeClass = health.status === 'online'
    ? styles.badgeOnline
    : health.status === 'degraded'
      ? styles.badgeDegraded
      : styles.badgeOffline

  return (
    <div
      className={styles.card}
      onClick={() => hasAnalytics && navigate(`/analytics/${platform.name}`)}
      style={{ cursor: hasAnalytics ? 'pointer' : 'default' }}
    >
      <div className={styles.cardTop}>
        <div className={styles.cardLeft}>
          <div className={styles.icon} style={{ backgroundColor: iconDef.bg, color: 'white' }}>
            {iconDef.icon}
          </div>
          <div>
            <div className={styles.cardTitle}>{platform.label}</div>
            <div className={styles.cardSubtitle}>{platform.type}</div>
          </div>
        </div>
        <span className={`${styles.badge} ${badgeClass}`}>
          {health.status}
        </span>
      </div>

      <div className={styles.details}>
        {health.latency !== undefined && (
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Latência</span>
            <span className={styles.detailValue}>{formatLatency(health.latency)}</span>
          </div>
        )}
        {health.statusCode && (
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Status HTTP</span>
            <span className={styles.detailValue}>{health.statusCode}</span>
          </div>
        )}
        {health.node && (
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Node</span>
            <span className={styles.detailValue}>{health.node}</span>
          </div>
        )}
        {health.pmId && (
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>PM2 ID</span>
            <span className={styles.detailValue}>{health.pmId}</span>
          </div>
        )}
      </div>

      {health.error && (
        <div className={styles.errorText}>{health.error}</div>
      )}

      <div className={styles.chartWrap} onClick={(e) => e.stopPropagation()} style={{ cursor: 'default' }}>
        <div className={styles.chartLabel}>
          <span>Latência (ao vivo)</span>
        </div>
        <StatusLineChart points={history} />
      </div>

      {hasAnalytics && health.status === 'online' && (
        <div style={{ marginTop: '0.5rem', fontSize: '0.7rem', color: 'var(--primary-500)', fontWeight: 500 }}>
          Clique para ver analytics →
        </div>
      )}
    </div>
  )
}

const PlatformStatusPage: React.FC = () => {
  const { data, isLoading, history } = usePlatformStatusHistory()
  const platforms = data?.platforms || []

  if (isLoading) {
    return (
      <div className={styles.page}>
        <div className={styles.loading}>Verificando status das plataformas...</div>
      </div>
    )
  }

  const onlineCount = platforms.filter(p => p.health.status === 'online').length

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Status das Plataformas</h1>
        <p className={styles.subtitle}>
          {onlineCount}/{platforms.length} serviços online · atualiza a cada 15s
        </p>
      </div>

      <div className={styles.grid}>
        {platforms.map((platform) => (
          <PlatformCard
            key={platform.name}
            platform={platform}
            history={history[platform.name] || []}
          />
        ))}
      </div>
    </div>
  )
}

export default PlatformStatusPage
