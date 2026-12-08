import React, { useState } from 'react'
import { css } from '@emotion/css'
import { useFinanceiroOverview, useFinanceiroDetalhado, useFinanceiroComparativo } from '../../modules/financeiro/hooks/financeiro.hooks'
import { FiDollarSign, FiTrendingUp, FiTrendingDown, FiBarChart2, FiList } from 'react-icons/fi'

function fmtDate(d: string | Date): string {
  if (!d) return '-'
  const date = typeof d === 'string' ? new Date(d) : d
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

function fmtCurrency(n: number | string): string {
  return `R$ ${Number(n).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
}

const styles = {
  page: css`padding:1.5rem;box-sizing:border-box;overflow-y:auto;background:var(--neutral-50);height:100%;`,
  header: css`display:flex;align-items:center;justify-content:space-between;margin-bottom:1.5rem;`,
  title: css`font-size:1.3rem;font-weight:700;color:var(--neutral-800);margin:0;display:flex;align-items:center;gap:0.5rem;`,
  periodSelect: css`
    padding:0.5rem 1rem;border:1px solid var(--neutral-200);border-radius:0.75rem;
    font-family:'Montserrat',sans-serif;font-size:0.85rem;background:white;color:var(--neutral-600);cursor:pointer;outline:none;
    &:focus{border-color:var(--primary-300);}
  `,
  grid: css`display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:1rem;margin-bottom:1.5rem;`,
  card: css`background:white;border:1px solid var(--neutral-100);border-radius:1rem;padding:1.25rem;box-shadow:0 1px 3px rgba(0,0,0,0.04);`,
  cardValue: css`font-size:1.8rem;font-weight:700;color:var(--neutral-800);`,
  cardLabel: css`font-size:0.7rem;color:var(--neutral-400);text-transform:uppercase;letter-spacing:0.03em;margin-top:0.15rem;`,
  cardSub: css`font-size:0.75rem;color:var(--neutral-500);margin-top:0.25rem;`,
  green: css`color:#059669;`,
  red: css`color:#dc2626;`,
  section: css`background:white;border:1px solid var(--neutral-100);border-radius:1rem;padding:1.25rem;margin-bottom:1rem;`,
  sectionTitle: css`font-size:0.9rem;font-weight:600;color:var(--neutral-700);margin:0 0 0.75rem;`,
  table: css`width:100%;border-collapse:collapse;font-size:0.8rem;`,
  th: css`text-align:left;padding:0.5rem 0.75rem;color:var(--neutral-400);font-weight:600;border-bottom:1px solid var(--neutral-100);`,
  td: css`padding:0.5rem 0.75rem;color:var(--neutral-600);border-bottom:1px solid var(--neutral-50);`,
  loading: css`display:flex;align-items:center;justify-content:center;height:300px;color:var(--neutral-300);`,
  tabs: css`display:flex;gap:0.25rem;margin-bottom:1rem;border-bottom:1px solid var(--neutral-100);padding-bottom:0.5rem;`,
  tab: css`
    padding:0.5rem 1rem;border:none;border-radius:0.5rem;background:transparent;font-family:'Montserrat',sans-serif;
    font-size:0.85rem;color:var(--neutral-500);cursor:pointer;display:flex;align-items:center;gap:0.4rem;
    &:hover{background:var(--primary-50);color:var(--primary-700);}
  `,
  tabActive: css`background:var(--primary-100);color:var(--primary-700);font-weight:600;`,
}

const PERIODS = [
  { value: '24h', label: '24h' }, { value: '7d', label: '7 dias' },
  { value: '30d', label: '30 dias' }, { value: '90d', label: '90 dias' }, { value: 'all', label: 'Todo período' },
]

function OverviewTab({ period }: { period: string }) {
  const { data, isLoading } = useFinanceiroOverview(period)
  if (isLoading) return <div className={styles.loading}>Carregando...</div>
  if (!data) return null

  return (
    <>
      <div className={styles.grid}>
        <div className={styles.card}>
          <div className={styles.cardValue}>{fmtCurrency(data.sales.revenue_total)}</div>
          <div className={styles.cardLabel}>Receita Total</div>
        </div>
        <div className={styles.card}>
          <div className={styles.cardValue}>{data.sales.total}</div>
          <div className={styles.cardLabel}>Pedidos</div>
        </div>
        <div className={styles.card}>
          <div className={styles.cardValue}>{fmtCurrency(data.sales.ticket_medio)}</div>
          <div className={styles.cardLabel}>Ticket Médio</div>
        </div>
        <div className={styles.card}>
          <div className={styles.cardValue}>{data.tickets.issued}</div>
          <div className={styles.cardLabel}>Tickets Emitidos</div>
        </div>
        <div className={styles.card}>
          <div className={styles.cardValue}>{data.tickets.revoked}</div>
          <div className={styles.cardLabel}>Tickets Cancelados</div>
        </div>
      </div>

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Receita por Dia</h2>
        <table className={styles.table}>
          <thead><tr><th className={styles.th}>Data</th><th className={styles.th}>Pedidos</th><th className={styles.th}>Receita</th></tr></thead>
          <tbody>{data.dailyRevenue.slice(0, 30).map((d, i) => (
            <tr key={i}><td className={styles.td}>{fmtDate(d.date)}</td><td className={styles.td}>{d.orders}</td><td className={styles.td}>{fmtCurrency(d.revenue)}</td></tr>
          ))}</tbody>
        </table>
      </div>

      {data.recentOrders?.length > 0 && (
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Últimos Pedidos</h2>
          <table className={styles.table}>
            <thead><tr><th className={styles.th}>Cliente</th><th className={styles.th}>Valor</th><th className={styles.th}>Data</th></tr></thead>
            <tbody>{data.recentOrders.map((o: any, i: number) => (
              <tr key={i}>
                <td className={styles.td}>{o.customer}</td>
                <td className={styles.td}>{fmtCurrency(o.totalAmount)}</td>
                <td className={styles.td}>{fmtDate(o.created_at)}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </>
  )
}

function ComparativoTab({ period }: { period: string }) {
  const { data, isLoading } = useFinanceiroComparativo(period)
  if (isLoading) return <div className={styles.loading}>Carregando...</div>
  if (!data || data.error) return <div className={styles.loading}>{data?.error || 'Indisponível'}</div>

  return (
    <div className={styles.grid}>
      <div className={styles.card}>
        <div className={styles.cardValue} style={{ fontSize: '1rem' }}>{fmtCurrency(data.current.revenue)}</div>
        <div className={styles.cardLabel}>Período Atual</div>
      </div>
      <div className={styles.card}>
        <div className={styles.cardValue} style={{ fontSize: '1rem' }}>R$ {Number(data.previous.revenue).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
        <div className={styles.cardLabel}>Período Anterior</div>
      </div>
      <div className={styles.card}>
        <div className={`${styles.cardValue} ${Number(data.diff.revenue) >= 0 ? styles.green : styles.red}`}>
          {Number(data.diff.revenue) >= 0 ? '+' : ''}{data.diff.revenuePct}%
        </div>
        <div className={styles.cardLabel}>Variação Receita</div>
        <div className={styles.cardSub}>R$ {Math.abs(Number(data.diff.revenue)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
      </div>
      <div className={styles.card}>
        <div className={styles.cardValue}>{data.current.total}</div>
        <div className={styles.cardLabel}>Pedidos (atual)</div>
      </div>
      <div className={styles.card}>
        <div className={styles.cardValue}>{data.previous.total}</div>
        <div className={styles.cardLabel}>Pedidos (anterior)</div>
      </div>
      <div className={styles.card}>
        <div className={`${styles.cardValue} ${Number(data.diff.total) >= 0 ? styles.green : styles.red}`}>
          {Number(data.diff.total) >= 0 ? '+' : ''}{data.diff.totalPct}%
        </div>
        <div className={styles.cardLabel}>Variação Pedidos</div>
      </div>
    </div>
  )
}

function DetalhadoTab({ period }: { period: string }) {
  const { data, isLoading } = useFinanceiroDetalhado(period)
  if (isLoading) return <div className={styles.loading}>Carregando...</div>
  if (!data) return null

  return (
    <>
      <p style={{ fontSize: '0.8rem', color: 'var(--neutral-400)', marginBottom: '0.75rem' }}>{data.total} pedidos no período</p>
      <div className={styles.section}>
        <table className={styles.table}>
          <thead><tr><th className={styles.th}>Código</th><th className={styles.th}>Cliente</th><th className={styles.th}>Valor</th><th className={styles.th}>Pagamento</th><th className={styles.th}>Status</th><th className={styles.th}>Data</th></tr></thead>
          <tbody>{data.orders.map((o: any, i: number) => (
            <tr key={i}>
              <td className={styles.td}>{o.orderCode || o.id?.slice(0, 8)}</td>
              <td className={styles.td}>{o.customer_name || o.customer_email || '-'}</td>
              <td className={styles.td}>{fmtCurrency(o.totalAmount)}</td>
              <td className={styles.td}>{o.payment_method || '-'}</td>
              <td className={styles.td}>{o.status}</td>
              <td className={styles.td}>{fmtDate(o.created_at)}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </>
  )
}

const FinanceiroPage: React.FC = () => {
  const [period, setPeriod] = useState('30d')
  const [tab, setTab] = useState<'overview' | 'comparativo' | 'detalhado'>('overview')

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}><FiDollarSign /> Financeiro</h1>
        <select className={styles.periodSelect} value={period} onChange={e => setPeriod(e.target.value)}>
          {PERIODS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      <div className={styles.tabs}>
        <button className={`${styles.tab} ${tab === 'overview' ? styles.tabActive : ''}`} onClick={() => setTab('overview')}><FiBarChart2 /> Resumo</button>
        <button className={`${styles.tab} ${tab === 'comparativo' ? styles.tabActive : ''}`} onClick={() => setTab('comparativo')}><FiTrendingUp /> Comparativo</button>
        <button className={`${styles.tab} ${tab === 'detalhado' ? styles.tabActive : ''}`} onClick={() => setTab('detalhado')}><FiList /> Pedidos</button>
      </div>

      {tab === 'overview' && <OverviewTab period={period} />}
      {tab === 'comparativo' && <ComparativoTab period={period} />}
      {tab === 'detalhado' && <DetalhadoTab period={period} />}
    </div>
  )
}

export default FinanceiroPage
