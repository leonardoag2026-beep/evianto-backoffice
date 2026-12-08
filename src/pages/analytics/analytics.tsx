import React, { useState } from 'react'
import { css } from '@emotion/css'
import { useAnalyticsOverview } from '../../modules/analytics/hooks/analytics.hooks'
import { useNavigate } from 'react-router-dom'
import { FiBarChart2, FiServer, FiGlobe, FiMessageSquare, FiHeadphones } from 'react-icons/fi'
import { BsWhatsapp } from 'react-icons/bs'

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
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 1.5rem;
  `,
  titleArea: css`
    h1 { margin: 0; font-size: 1.5rem; font-weight: 700; color: var(--neutral-800); }
    p { margin: 0.25rem 0 0; font-size: 0.85rem; color: var(--neutral-400); }
  `,
  periodSelect: css`
    padding: 0.5rem 1rem;
    border: 1px solid var(--neutral-200);
    border-radius: 0.75rem;
    font-family: 'Montserrat', sans-serif;
    font-size: 0.85rem;
    background: white;
    color: var(--neutral-600);
    cursor: pointer;
    outline: none;
    &:focus { border-color: var(--primary-300); }
  `,
  grid: css`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 1rem;
  `,
  card: css`
    background: white;
    border: 1px solid var(--neutral-100);
    border-radius: 1rem;
    padding: 1.25rem;
    cursor: pointer;
    transition: box-shadow 0.2s ease, transform 0.15s ease;
    box-shadow: 0 1px 3px rgba(0,0,0,0.04);
    &:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.08); transform: translateY(-2px); }
  `,
  cardTop: css`
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-bottom: 1rem;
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
    color: white;
  `,
  cardTitle: css`
    font-size: 0.95rem;
    font-weight: 600;
    color: var(--neutral-700);
  `,
  cardSubtitle: css`
    font-size: 0.75rem;
    color: var(--neutral-400);
  `,
  stats: css`
    display: flex;
    gap: 1rem;
    flex-wrap: wrap;
  `,
  stat: css`
    flex: 1;
    min-width: 80px;
  `,
  statValue: css`
    font-size: 1.5rem;
    font-weight: 700;
    color: var(--neutral-800);
  `,
  statLabel: css`
    font-size: 0.7rem;
    color: var(--neutral-400);
    text-transform: uppercase;
    letter-spacing: 0.03em;
    margin-top: 0.15rem;
  `,
  loading: css`
    display: flex;
    align-items: center;
    justify-content: center;
    height: 300px;
    color: var(--neutral-300);
  `,
}

const platforms = [
  { key: 'website', label: 'Website', icon: <FiGlobe />, bg: '#059669', path: '/analytics/website' },
  { key: 'server', label: 'Evianto Server', icon: <FiServer />, bg: '#6366f1', path: '/analytics/server' },
  { key: 'bot', label: 'WhatsApp Bot', icon: <BsWhatsapp />, bg: '#25D366', path: '/analytics/bot' },
  { key: 'backoffice', label: 'Backoffice', icon: <FiHeadphones />, bg: '#f59e0b', path: '/analytics/backoffice' },
]

const PERIODS = [
  { value: '24h', label: 'Últimas 24h' },
  { value: '7d', label: 'Últimos 7 dias' },
  { value: '30d', label: 'Últimos 30 dias' },
  { value: '90d', label: 'Últimos 90 dias' },
]

const AnalyticsPage: React.FC = () => {
  const [period, setPeriod] = useState('7d')
  const { data, isLoading } = useAnalyticsOverview(period)
  const navigate = useNavigate()

  if (isLoading) {
    return <div className={styles.page}><div className={styles.loading}>Carregando analytics...</div></div>
  }

  const p = data?.platforms

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.titleArea}>
          <h1>Analytics</h1>
          <p>Métricas consolidadas de todas as plataformas</p>
        </div>
        <select className={styles.periodSelect} value={period} onChange={e => setPeriod(e.target.value)}>
          {PERIODS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
      </div>

      <div className={styles.grid}>
        <div className={styles.card} onClick={() => navigate('/analytics/website')}>
          <div className={styles.cardTop}>
            <div className={styles.icon} style={{ backgroundColor: '#059669' }}><FiGlobe /></div>
            <div><div className={styles.cardTitle}>Website</div><div className={styles.cardSubtitle}>E-commerce</div></div>
          </div>
          <div className={styles.stats}>
            <div className={styles.stat}>
              <div className={styles.statValue}>{p?.website?.pageviews ?? 0}</div>
              <div className={styles.statLabel}>Pageviews</div>
            </div>
          </div>
        </div>

        <div className={styles.card} onClick={() => navigate('/analytics/server')}>
          <div className={styles.cardTop}>
            <div className={styles.icon} style={{ backgroundColor: '#6366f1' }}><FiServer /></div>
            <div><div className={styles.cardTitle}>Evianto Server</div><div className={styles.cardSubtitle}>API</div></div>
          </div>
          <div className={styles.stats}>
            <div className={styles.stat}>
              <div className={styles.statValue}>{p?.server?.apiCalls ?? 0}</div>
              <div className={styles.statLabel}>Chamadas</div>
            </div>
          </div>
        </div>

        <div className={styles.card} onClick={() => navigate('/analytics/bot')}>
          <div className={styles.cardTop}>
            <div className={styles.icon} style={{ backgroundColor: '#25D366' }}><BsWhatsapp /></div>
            <div><div className={styles.cardTitle}>WhatsApp Bot</div><div className={styles.cardSubtitle}>Atendimento</div></div>
          </div>
          <div className={styles.stats}>
            <div className={styles.stat}>
              <div className={styles.statValue}>{p?.bot?.interactions ?? 0}</div>
              <div className={styles.statLabel}>Interações</div>
            </div>
            <div className={styles.stat}>
              <div className={styles.statValue}>{p?.bot?.sales ?? 0}</div>
              <div className={styles.statLabel}>Vendas</div>
            </div>
          </div>
        </div>

        <div className={styles.card} onClick={() => navigate('/analytics/backoffice')}>
          <div className={styles.cardTop}>
            <div className={styles.icon} style={{ backgroundColor: '#f59e0b' }}><FiHeadphones /></div>
            <div><div className={styles.cardTitle}>Backoffice</div><div className={styles.cardSubtitle}>Atendimento humano</div></div>
          </div>
          <div className={styles.stats}>
            <div className={styles.stat}>
              <div className={styles.statValue}>{p?.backoffice?.openConversations ?? 0}</div>
              <div className={styles.statLabel}>Abertos</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AnalyticsPage
