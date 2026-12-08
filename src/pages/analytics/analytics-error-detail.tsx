import React from 'react'
import { css } from '@emotion/css'
import { useParams, useNavigate } from 'react-router-dom'
import { useAnalyticsErrorById } from '../../modules/analytics/hooks/analytics.hooks'
import { FiArrowLeft, FiAlertCircle, FiServer, FiClock, FiCalendar, FiGlobe } from 'react-icons/fi'

const styles = {
  page: css`padding: 1.5rem; box-sizing: border-box; overflow-y: auto; background: var(--neutral-50); height: 100%;`,
  back: css`
    display: inline-flex; align-items: center; gap: 0.5rem; cursor: pointer; color: var(--neutral-500);
    font-size: 0.85rem; margin-bottom: 1.5rem;
    &:hover { color: var(--primary-600); }
  `,
  header: css`margin-bottom: 1.5rem;`,
  title: css`font-size: 1.3rem; font-weight: 700; color: var(--neutral-800); margin: 0; display: flex; align-items: center; gap: 0.75rem;`,
  subtitle: css`font-size: 0.75rem; color: var(--neutral-400); margin-top: 0.2rem;`,

  grid: css`display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;`,
  card: css`
    background: white; border: 1px solid var(--neutral-100); border-radius: 1rem; padding: 1.25rem;
    box-shadow: 0 1px 3px rgba(0,0,0,0.04);
  `,
  cardValue: css`font-size: 1rem; font-weight: 600; color: var(--neutral-800); font-family: monospace; word-break: break-all;`,
  cardLabel: css`font-size: 0.65rem; color: var(--neutral-400); text-transform: uppercase; letter-spacing: 0.03em; margin-top: 0.25rem; display: flex; align-items: center; gap: 0.35rem;`,

  sectionTitle: css`font-size: 0.9rem; font-weight: 600; color: var(--neutral-700); margin: 0 0 0.75rem;`,
  pre: css`
    background: #1e1e2e; color: #cdd6f4; border-radius: 0.75rem; padding: 1.25rem;
    font-size: 0.8rem; font-family: 'JetBrains Mono', 'Fira Code', monospace; overflow-x: auto;
    white-space: pre-wrap; word-break: break-word; line-height: 1.6; margin: 0;
  `,
  section: css`background: white; border: 1px solid var(--neutral-100); border-radius: 1rem; padding: 1.25rem; margin-bottom: 1rem;`,
  loading: css`display: flex; align-items: center; justify-content: center; height: 300px; color: var(--neutral-300);`,
  errorStatus: css`color: #dc2626;`,
  userAgent: css`font-size: 0.75rem; color: var(--neutral-400); word-break: break-all; margin-top: 0.25rem;`,
}

const AnalyticsErrorDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data, isLoading } = useAnalyticsErrorById(id)

  if (isLoading) return <div className={styles.page}><div className={styles.loading}>Carregando...</div></div>

  if (!data) return (
    <div className={styles.page}>
      <div className={styles.back} onClick={() => navigate(-1)}><FiArrowLeft /> Voltar</div>
      <p style={{ color: 'var(--neutral-400)' }}>Erro não encontrado</p>
    </div>
  )

  return (
    <div className={styles.page}>
      <div className={styles.back} onClick={() => navigate('/analytics/server?tab=errors')}><FiArrowLeft /> Voltar para erros</div>

      <div className={styles.header}>
        <h1 className={styles.title}>
          <FiAlertCircle style={{ color: '#dc2626' }} />
          {data.errorCode || 'Erro'}
        </h1>
        <p className={styles.subtitle}>{data.page}</p>
      </div>

      <div className={styles.grid}>
        <div className={styles.card}>
          <div className={`${styles.cardValue} ${styles.errorStatus}`}>{data.statusCode}</div>
          <div className={styles.cardLabel}><FiServer /> Status</div>
        </div>
        <div className={styles.card}>
          <div className={styles.cardValue}>{data.method}</div>
          <div className={styles.cardLabel}>Método</div>
        </div>
        <div className={styles.card}>
          <div className={styles.cardValue}>{data.latencyMs}ms</div>
          <div className={styles.cardLabel}><FiClock /> Latência</div>
        </div>
        <div className={styles.card}>
          <div className={styles.cardValue} style={{ fontSize: '0.85rem' }}>{data.ip || '-'}</div>
          <div className={styles.cardLabel}><FiGlobe /> IP</div>
        </div>
        <div className={styles.card}>
          <div className={styles.cardValue} style={{ fontSize: '0.85rem' }}>
            {data.createdAt ? new Date(data.createdAt).toLocaleString('pt-BR') : '-'}
          </div>
          <div className={styles.cardLabel}><FiCalendar /> Data</div>
        </div>
      </div>

      {data.userAgent && (
        <p className={styles.userAgent} style={{ marginTop: '-0.75rem', marginBottom: '1.5rem' }}>
          User-Agent: {data.userAgent}
        </p>
      )}

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Rota</h2>
        <p style={{ fontFamily: 'monospace', fontSize: '0.85rem', color: 'var(--neutral-600)', margin: 0 }}>
          {data.method} {data.page}
        </p>
      </div>

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Mensagem</h2>
        <p style={{ fontSize: '0.9rem', color: 'var(--neutral-600)', margin: 0 }}>
          {data.metadata?.message || '—'}
        </p>
      </div>

      {data.metadata?.issues && data.metadata.issues.length > 0 && (
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Issues</h2>
          <ul style={{ margin: 0, paddingLeft: '1.25rem' }}>
            {data.metadata.issues.map((issue: any, i: number) => (
              <li key={i} style={{ fontSize: '0.8rem', color: 'var(--neutral-600)', marginBottom: '0.25rem' }}>
                {issue.path ? <strong>{issue.path.join('.')}: </strong> : ''}
                {issue.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Body Completo</h2>
        <pre className={styles.pre}>{JSON.stringify(data.metadata || data, null, 2)}</pre>
      </div>
    </div>
  )
}

export default AnalyticsErrorDetailPage
