import React, { useState } from 'react'
import { css } from '@emotion/css'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { useWebsiteAnalytics, useServerAnalytics, useBotAnalytics, useBackofficeAnalytics, usePostgresAnalytics, useRedisAnalytics, useEvolutionAnalytics, useWebsiteSessions, useWebsiteIps, useWebsiteSessionDetail, useServerIps, useServerIpDetail, useAnalyticsErrors } from '../../modules/analytics/hooks/analytics.hooks'
import { FiArrowLeft, FiBarChart2, FiGlobe, FiServer, FiDatabase, FiActivity, FiUsers, FiMonitor, FiAlertCircle, FiX, FiChevronDown, FiChevronRight } from 'react-icons/fi'
import { BsWhatsapp } from 'react-icons/bs'
import { MdHeadphones } from 'react-icons/md'
import { SiRedis } from 'react-icons/si'
import { MiniLineChart, MiniMultiLineChart, MiniBarChart } from '../../shared/components/charts/mini-charts'

const styles = {
  page: css`padding: 1.5rem; box-sizing: border-box; overflow-y: auto; background: var(--neutral-50); height: 100%;`,
  back: css`
    display: inline-flex; align-items: center; gap: 0.5rem; cursor: pointer; color: var(--neutral-500);
    font-size: 0.85rem; margin-bottom: 1.5rem;
    &:hover { color: var(--primary-600); }
  `,
  header: css`display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.5rem;`,
  title: css`font-size: 1.3rem; font-weight: 700; color: var(--neutral-800); margin: 0;`,
  periodSelect: css`
    padding: 0.5rem 1rem; border: 1px solid var(--neutral-200); border-radius: 0.75rem;
    font-family: 'Montserrat', sans-serif; font-size: 0.85rem; background: white; color: var(--neutral-600);
    cursor: pointer; outline: none;
    &:focus { border-color: var(--primary-300); }
  `,
  grid: css`display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;`,
  card: css`
    background: white; border: 1px solid var(--neutral-100); border-radius: 1rem; padding: 1.25rem;
    box-shadow: 0 1px 3px rgba(0,0,0,0.04);
  `,
  cardValue: css`font-size: 1.8rem; font-weight: 700; color: var(--neutral-800);`,
  cardLabel: css`font-size: 0.7rem; color: var(--neutral-400); text-transform: uppercase; letter-spacing: 0.03em; margin-top: 0.15rem;`,
  section: css`background: white; border: 1px solid var(--neutral-100); border-radius: 1rem; padding: 1.25rem; margin-bottom: 1rem;`,
  sectionTitle: css`font-size: 0.9rem; font-weight: 600; color: var(--neutral-700); margin: 0 0 0.75rem;`,
  table: css`width: 100%; border-collapse: collapse; font-size: 0.8rem;`,
  th: css`text-align: left; padding: 0.5rem 0.75rem; color: var(--neutral-400); font-weight: 600; border-bottom: 1px solid var(--neutral-100);`,
  td: css`padding: 0.5rem 0.75rem; color: var(--neutral-600); border-bottom: 1px solid var(--neutral-50);`,
  loading: css`display: flex; align-items: center; justify-content: center; height: 300px; color: var(--neutral-300);`,
  errorRow: css`color: #dc2626;`,
  badge: css`
    display: inline-block; padding: 0.15rem 0.5rem; border-radius: 0.5rem; font-size: 0.7rem; font-weight: 600;
    background: #dc262610; color: #dc2626; font-family: monospace;
  `,
  viewBodyBtn: css`
    padding: 0.3rem 0.75rem; border: 1px solid var(--primary-300); border-radius: 0.5rem;
    background: white; color: var(--primary-600); font-size: 0.7rem; cursor: pointer; font-family: 'Montserrat', sans-serif;
    &:hover { background: var(--primary-50); }
  `,

  // Modal
  overlay: css`
    position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.4);
    display: flex; align-items: center; justify-content: center; z-index: 1000;
  `,
  modal: css`
    background: white; border-radius: 1rem; max-width: 700px; width: 90%; max-height: 80vh;
    display: flex; flex-direction: column; box-shadow: 0 20px 60px rgba(0,0,0,0.15);
  `,
  modalHeader: css`
    display: flex; align-items: center; justify-content: space-between;
    padding: 1rem 1.5rem; border-bottom: 1px solid var(--neutral-100);
  `,
  modalTitle: css`font-size: 1rem; font-weight: 600; color: var(--neutral-700); margin: 0;`,
  modalClose: css`
    background: none; border: none; cursor: pointer; color: var(--neutral-400); font-size: 1.2rem;
    padding: 0.25rem; display: flex;
    &:hover { color: var(--neutral-600); }
  `,
  modalBody: css`padding: 1.5rem; overflow-y: auto; flex: 1;`,
  pre: css`
    background: #1e1e2e; color: #cdd6f4; border-radius: 0.75rem; padding: 1rem;
    font-size: 0.75rem; font-family: 'JetBrains Mono', monospace; overflow-x: auto;
    white-space: pre-wrap; word-break: break-word; line-height: 1.5; margin: 0;
  `,
}

const PERIODS = [
  { value: '24h', label: '24h' }, { value: '7d', label: '7 dias' },
  { value: '30d', label: '30 dias' }, { value: '90d', label: '90 dias' },
]

function PageShell({ title, children }: { title: string; children: React.ReactNode }) {
  const navigate = useNavigate()
  const [period, setPeriod] = useState('7d')
  return (
    <div className={styles.page}>
      <div className={styles.back} onClick={() => navigate('/analytics')}>
        <FiArrowLeft /> Voltar para Analytics
      </div>
      <div className={styles.header}>
        <h1 className={styles.title}>{title}</h1>
        <select className={styles.periodSelect} value={period} onChange={e => setPeriod(e.target.value)}>
          {PERIODS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>
      {React.cloneElement(children as any, { period })}
    </div>
  )
}

const tabStyles = {
  tabs: css`display:flex;gap:0.25rem;margin-bottom:1rem;border-bottom:1px solid var(--neutral-100);padding-bottom:0.5rem;`,
  tab: css`
    padding:0.5rem 1rem;border:none;border-radius:0.5rem;background:transparent;font-family:'Montserrat',sans-serif;
    font-size:0.85rem;color:var(--neutral-500);cursor:pointer;display:flex;align-items:center;gap:0.4rem;
    &:hover {background:var(--primary-50);color:var(--primary-700);}
  `,
  tabActive: css`background:var(--primary-100);color:var(--primary-700);font-weight:600;`,
}

function WebsiteDetail({ period }: { period: string }) {
  const [tab, setTab] = useState<'dashboard' | 'sessions' | 'ips'>('dashboard')
  const { data, isLoading } = useWebsiteAnalytics(period)
  const { data: sessions, isLoading: loadingSessions } = useWebsiteSessions(tab === 'sessions' ? period : undefined)
  const { data: ips, isLoading: loadingIps } = useWebsiteIps(tab === 'ips' ? period : undefined)
  const [selectedSession, setSelectedSession] = useState<string | null>(null)
  const { data: sessionDetail } = useWebsiteSessionDetail(selectedSession || '')

  if (isLoading) return <div className={styles.loading}>Carregando...</div>
  if (!data) return null

  return (
    <>
      <div className={tabStyles.tabs}>
        <button className={`${tabStyles.tab} ${tab === 'dashboard' ? tabStyles.tabActive : ''}`} onClick={() => setTab('dashboard')}><FiBarChart2 /> Dashboard</button>
        <button className={`${tabStyles.tab} ${tab === 'sessions' ? tabStyles.tabActive : ''}`} onClick={() => setTab('sessions')}><FiMonitor /> Sessões</button>
        <button className={`${tabStyles.tab} ${tab === 'ips' ? tabStyles.tabActive : ''}`} onClick={() => setTab('ips')}><FiUsers /> IPs</button>
      </div>

      {tab === 'dashboard' && <>
        <div className={styles.grid}>
          <div className={styles.card}><div className={styles.cardValue}>{data.total}</div><div className={styles.cardLabel}>Pageviews</div></div>
          <div className={styles.card}><div className={styles.cardValue}>{data.uniques}</div><div className={styles.cardLabel}>Visitantes Únicos</div></div>
          <div className={styles.card}><div className={styles.cardValue}>{(data.avgDurationMs / 1000).toFixed(1)}s</div><div className={styles.cardLabel}>Tempo Médio</div></div>
        </div>
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Pageviews por Dia</h2>
          <MiniLineChart data={data.daily.map(d => ({ label: d.date, value: d.count }))} color="#059669" />
        </div>
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Páginas Mais Acessadas</h2>
          <table className={styles.table}>
            <thead><tr><th className={styles.th}>Página</th><th className={styles.th}>Views</th><th className={styles.th}>Únicos</th></tr></thead>
            <tbody>{data.topPages.slice(0, 10).map((p, i) => (
              <tr key={i}><td className={styles.td}>{p.page}</td><td className={styles.td}>{p.views}</td><td className={styles.td}>{p.uniques}</td></tr>
            ))}</tbody>
          </table>
        </div>
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Origem do Tráfego</h2>
          <table className={styles.table}>
            <thead><tr><th className={styles.th}>Fonte</th><th className={styles.th}>Acessos</th></tr></thead>
            <tbody>{data.referrers.slice(0, 10).map((r, i) => (
              <tr key={i}><td className={styles.td}>{r.source}</td><td className={styles.td}>{r.count}</td></tr>
            ))}</tbody>
          </table>
        </div>
      </>}

      {tab === 'sessions' && <>
        {selectedSession && sessionDetail ? (
          <div>
            <button style={{marginBottom:'1rem',padding:'0.4rem 0.8rem',border:'1px solid var(--neutral-200)',borderRadius:'0.5rem',background:'white',cursor:'pointer',fontSize:'0.8rem'}}
              onClick={() => setSelectedSession(null)}>← Voltar para lista</button>
            <div className={styles.grid}>
              <div className={styles.card}><div className={styles.cardValue}>{sessionDetail.session?.ip || '-'}</div><div className={styles.cardLabel}>IP</div></div>
              <div className={styles.card}><div className={styles.cardValue}>{sessionDetail.pageviews?.length || 0}</div><div className={styles.cardLabel}>Páginas</div></div>
              <div className={styles.card}><div className={styles.cardValue}>{(sessionDetail.durationMs / 1000).toFixed(1)}s</div><div className={styles.cardLabel}>Duração Total</div></div>
              <div className={styles.card}><div className={styles.cardValue}>{sessionDetail.session?.referrer || 'direto'}</div><div className={styles.cardLabel}>Origem</div></div>
            </div>
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>Páginas Visitadas</h2>
              <table className={styles.table}>
                <thead><tr><th className={styles.th}>#</th><th className={styles.th}>Página</th><th className={styles.th}>Horário</th><th className={styles.th}>Tempo (s)</th></tr></thead>
                <tbody>{sessionDetail.pageviews?.map((pv: any, i: number) => {
                  const exit = sessionDetail.exits?.find((e: any) => e.page === pv.page)
                  return (
                    <tr key={i}><td className={styles.td}>{i + 1}</td><td className={styles.td}>{pv.page}</td>
                      <td className={styles.td}>{new Date(pv.created_at).toLocaleString('pt-BR')}</td>
                      <td className={styles.td}>{exit ? (exit.duration_ms / 1000).toFixed(1) : '-'}</td></tr>
                  )
                })}</tbody>
              </table>
            </div>
          </div>
        ) : (
          <>
            <p style={{fontSize:'0.8rem',color:'var(--neutral-400)',marginBottom:'0.75rem'}}>
              {sessions?.total || 0} sessões no período · clique em uma para ver detalhes
            </p>
            <div className={styles.section}>
              <table className={styles.table}>
                <thead><tr><th className={styles.th}>IP</th><th className={styles.th}>Session</th><th className={styles.th}>Páginas</th><th className={styles.th}>Tempo</th><th className={styles.th}>Primeiro</th><th className={styles.th}>Último</th></tr></thead>
                <tbody>{sessions?.sessions?.slice(0, 30).map((s: any, i: number) => (
                  <tr key={i} style={{cursor:'pointer'}} onClick={() => setSelectedSession(s.session_id)}>
                    <td className={styles.td}>{s.ip || '-'}</td>
                    <td className={styles.td} style={{fontSize:'0.65rem',fontFamily:'monospace'}}>{s.session_id?.slice(0, 12)}...</td>
                    <td className={styles.td}>{s.pageviews} ({s.pages_visited} págs)</td>
                    <td className={styles.td}>{(s.total_duration_ms / 1000).toFixed(0)}s</td>
                    <td className={styles.td}>{new Date(s.first_seen).toLocaleString('pt-BR')}</td>
                    <td className={styles.td}>{new Date(s.last_seen).toLocaleString('pt-BR')}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </>
        )}
      </>}

      {tab === 'ips' && <>
        <p style={{fontSize:'0.8rem',color:'var(--neutral-400)',marginBottom:'0.75rem'}}>
          {ips?.totalIps || 0} IPs únicos · cada IP pode representar múltiplas sessões (session_id)
        </p>
        <div className={styles.section}>
          <table className={styles.table}>
            <thead><tr><th className={styles.th}>IP</th><th className={styles.th}>Sessões</th><th className={styles.th}>Pageviews</th><th className={styles.th}>Primeiro</th><th className={styles.th}>Último</th></tr></thead>
            <tbody>{ips?.ips?.slice(0, 50).map((ip: any, i: number) => (
              <tr key={i}><td className={styles.td}>{ip.ip}</td>
                <td className={styles.td}>{ip.sessions}</td>
                <td className={styles.td}>{ip.pageviews}</td>
                <td className={styles.td}>{new Date(ip.first_seen).toLocaleString('pt-BR')}</td>
                <td className={styles.td}>{new Date(ip.last_seen).toLocaleString('pt-BR')}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </>}
    </>
  )
}

function ServerDetail({ period }: { period: string }) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const tab = searchParams.get('tab') || 'dashboard'
  const setTab = (t: string) => navigate(`/analytics/server?tab=${t}`, { replace: true })
  const { data, isLoading } = useServerAnalytics(period)
  const { data: ips, isLoading: loadingIps } = useServerIps(tab === 'ips' ? period : undefined)
  const [selectedIp, setSelectedIp] = useState<string | null>(null)
  const { data: ipDetail } = useServerIpDetail(selectedIp || '', period)
  const [errorsExpanded, setErrorsExpanded] = useState<string | null>(null)
  const [errorsModal, setErrorsModal] = useState<any>(null)

  if (isLoading) return <div className={styles.loading}>Carregando...</div>
  if (!data) return null

  return (
    <>
      <div className={tabStyles.tabs}>
        <button className={`${tabStyles.tab} ${tab === 'dashboard' ? tabStyles.tabActive : ''}`} onClick={() => setTab('dashboard')}><FiBarChart2 /> Dashboard</button>
        <button className={`${tabStyles.tab} ${tab === 'ips' ? tabStyles.tabActive : ''}`} onClick={() => setTab('ips')}><FiUsers /> IPs</button>
        <button className={`${tabStyles.tab} ${tab === 'errors' ? tabStyles.tabActive : ''}`} onClick={() => setTab('errors')}><FiAlertCircle /> Erros</button>
      </div>

      {tab === 'dashboard' && <>
        <div className={styles.grid}>
          <div className={styles.card}><div className={styles.cardValue}>{data.totalApiCalls}</div><div className={styles.cardLabel}>Chamadas</div></div>
          <div className={styles.card}><div className={styles.cardValue}>{data.avgRpm}</div><div className={styles.cardLabel}>RPM Médio</div></div>
          <div className={styles.card}><div className={styles.cardValue}>{data.avgLatencyMs}ms</div><div className={styles.cardLabel}>Latência Média</div></div>
          <div className={styles.card}><div className={styles.cardValue}>{data.p95LatencyMs}ms</div><div className={styles.cardLabel}>P95 Latência</div></div>
          <div className={styles.card}><div className={styles.cardValue}>{data.sales.total}</div><div className={styles.cardLabel}>Vendas</div></div>
          <div className={styles.card}><div className={styles.cardValue}>R$ {Number(data.sales.revenue).toLocaleString('pt-BR')}</div><div className={styles.cardLabel}>Receita</div></div>
          <div className={styles.card}><div className={styles.cardValue}>{data.tickets}</div><div className={styles.cardLabel}>Tickets</div></div>
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Latência</h2>
          <MiniBarChart
            data={[
              { label: 'Latência Média', value: data.avgLatencyMs },
              { label: 'P95 Latência', value: data.p95LatencyMs },
            ]}
            color="#6366f1"
            valueSuffix="ms"
          />
        </div>

        {data.errors.length > 0 && (
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Erros por Rota</h2>
            <MiniBarChart data={data.errors.map(e => ({ label: e.page, value: e.count }))} color="#dc2626" />
            <table className={styles.table} style={{ marginTop: '0.75rem' }}>
              <thead><tr><th className={styles.th}>Rota</th><th className={styles.th}>Erros</th></tr></thead>
              <tbody>{data.errors.map((e, i) => (
                <tr key={i}><td className={styles.td}>{e.page}</td><td className={`${styles.td} ${styles.errorRow}`}>{e.count}</td></tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </>}

      {tab === 'ips' && <>
        {selectedIp && ipDetail ? (
          <div>
            <button style={{marginBottom:'1rem',padding:'0.4rem 0.8rem',border:'1px solid var(--neutral-200)',borderRadius:'0.5rem',background:'white',cursor:'pointer',fontSize:'0.8rem'}}
              onClick={() => setSelectedIp(null)}>← Voltar para lista</button>
            <div className={styles.grid}>
              <div className={styles.card}><div className={styles.cardValue}>{ipDetail.ip}</div><div className={styles.cardLabel}>IP</div></div>
              <div className={styles.card}><div className={styles.cardValue}>{ipDetail.stats.total}</div><div className={styles.cardLabel}>Chamadas</div></div>
              <div className={styles.card}><div className={styles.cardValue}>{ipDetail.stats.errors}</div><div className={styles.cardLabel}>Erros</div></div>
              <div className={styles.card}><div className={styles.cardValue}>{ipDetail.stats.avg_latency}ms</div><div className={styles.cardLabel}>Latência Média</div></div>
            </div>
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>Chamadas Recentes</h2>
              <table className={styles.table}>
                <thead><tr><th className={styles.th}>Método</th><th className={styles.th}>Rota</th><th className={styles.th}>Status</th><th className={styles.th}>Latência</th><th className={styles.th}>Data</th></tr></thead>
                <tbody>{ipDetail.calls.slice(0, 50).map((c: any, i: number) => (
                  <tr key={i}>
                    <td className={styles.td}>{c.method}</td>
                    <td className={styles.td}>{c.page}</td>
                    <td className={`${styles.td} ${c.status_code >= 400 ? styles.errorRow : ''}`}>{c.status_code}</td>
                    <td className={styles.td}>{c.latency_ms}ms</td>
                    <td className={styles.td}>{new Date(c.created_at).toLocaleString('pt-BR')}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </div>
        ) : (
          <>
            <p style={{fontSize:'0.8rem',color:'var(--neutral-400)',marginBottom:'0.75rem'}}>
              {ips?.totalIps || 0} IPs únicos no período · clique para ver detalhes
            </p>
            <div className={styles.section}>
              <table className={styles.table}>
                <thead><tr><th className={styles.th}>IP</th><th className={styles.th}>Chamadas</th><th className={styles.th}>Erros</th><th className={styles.th}>Latência Média</th><th className={styles.th}>Primeiro</th><th className={styles.th}>Último</th></tr></thead>
                <tbody>{ips?.ips?.slice(0, 50).map((s: any, i: number) => (
                  <tr key={i} style={{cursor:'pointer'}} onClick={() => setSelectedIp(s.ip)}>
                    <td className={styles.td}>{s.ip}</td>
                    <td className={styles.td}>{s.total_calls}</td>
                    <td className={`${styles.td} ${s.error_calls > 0 ? styles.errorRow : ''}`}>{s.error_calls}</td>
                    <td className={styles.td}>{s.avg_latency_ms}ms</td>
                    <td className={styles.td}>{new Date(s.first_seen).toLocaleString('pt-BR')}</td>
                    <td className={styles.td}>{new Date(s.last_seen).toLocaleString('pt-BR')}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </>
        )}
      </>}

      {tab === 'errors' && (
        <ServerErrorsContent period={period} expanded={errorsExpanded} setExpanded={setErrorsExpanded} modal={errorsModal} setModal={setErrorsModal} />
      )}
    </>
  )
}

function JsonModal({ data, onClose }: { data: any; onClose: () => void }) {
  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>Body do Erro</h2>
          <button className={styles.modalClose} onClick={onClose}><FiX /></button>
        </div>
        <div className={styles.modalBody}>
          <pre className={styles.pre}>{JSON.stringify(data, null, 2)}</pre>
        </div>
      </div>
    </div>
  )
}

function ServerErrorsContent({ period, expanded, setExpanded, modal, setModal }: {
  period: string
  expanded: string | null
  setExpanded: (v: string | null) => void
  modal: any
  setModal: (v: any) => void
}) {
  const navigate = useNavigate()
  const { data, isLoading } = useAnalyticsErrors({ period })

  if (isLoading) return <div className={styles.loading}>Carregando erros...</div>

  const grouped = data?.grouped ?? []
  const rows = data?.rows ?? []
  const expandedRows = expanded
    ? rows.filter((r: any) => {
        const [route, status] = expanded.split('|')
        return r.page === route && String(r.statusCode) === status
      })
    : []

  return (
    <>
      {modal && <JsonModal data={modal} onClose={() => setModal(null)} />}

      {grouped.length === 0 ? (
        <p style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--neutral-400)', fontSize: '0.85rem' }}>
          Nenhum erro no período
        </p>
      ) : (
        <div className={styles.section}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}></th>
                <th className={styles.th}>Rota</th>
                <th className={styles.th}>Status</th>
                <th className={styles.th}>Erros</th>
                <th className={styles.th}>Latência</th>
                <th className={styles.th}>Erro Principal</th>
              </tr>
            </thead>
            <tbody>
              {grouped.map((g: any, i: number) => {
                const key = `${g.page}|${g.status_code}`
                const isExpanded = expanded === key
                return (
                  <React.Fragment key={i}>
                    <tr style={{ cursor: 'pointer' }} onClick={() => setExpanded(isExpanded ? null : key)}>
                      <td className={styles.td} style={{ width: 24 }}>
                        {isExpanded ? <FiChevronDown /> : <FiChevronRight />}
                      </td>
                      <td className={styles.td} style={{ fontFamily: 'monospace', fontSize: '0.75rem', maxWidth: 350, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {g.page}
                      </td>
                      <td className={styles.td}><span className={styles.badge}>{g.status_code}</span></td>
                      <td className={`${styles.td} ${styles.errorRow}`}>{g.total}</td>
                      <td className={styles.td}>{g.min_ms}ms ~ {g.max_ms}ms</td>
                      <td className={styles.td} style={{ fontFamily: 'monospace', fontSize: '0.7rem', color: 'var(--neutral-400)' }}>
                        {g.top_error_code || '-'}
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr>
                        <td className={styles.td} colSpan={6} style={{ padding: '0.75rem 1.25rem 0.75rem 2.5rem', background: '#f8fafc' }}>
                          {expandedRows.length === 0 ? (
                            <p style={{ fontSize: '0.8rem', color: 'var(--neutral-400)' }}>Nenhum detalhe disponível</p>
                          ) : (
                            expandedRows.map((r: any, j: number) => (
                              <div key={j} style={{ marginBottom: '0.75rem', paddingBottom: '0.75rem', borderBottom: j < expandedRows.length - 1 ? '1px solid var(--neutral-100)' : 'none' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                  <div style={{ fontSize: '0.75rem', color: 'var(--neutral-500)' }}>
                                    <strong style={{ color: 'var(--neutral-600)' }}>IP:</strong> {r.ip || '-'}
                                  </div>
                                  <div style={{ fontSize: '0.75rem', color: 'var(--neutral-500)' }}>
                                    <strong style={{ color: 'var(--neutral-600)' }}>Data:</strong>{' '}
                                    {r.createdAt ? new Date(r.createdAt).toLocaleString('pt-BR') : '-'}
                                  </div>
                                  <div style={{ fontSize: '0.75rem', color: 'var(--neutral-500)' }}>
                                    <strong style={{ color: 'var(--neutral-600)' }}>Latência:</strong> {r.latencyMs}ms
                                  </div>
                                  <div style={{ fontSize: '0.75rem', color: 'var(--neutral-500)' }}>
                                    <strong style={{ color: 'var(--neutral-600)' }}>Método:</strong> {r.method}
                                  </div>
                                </div>
                                <button className={styles.viewBodyBtn} onClick={() => navigate(`/analytics/server/errors/${r.id}`)}>
                                    <FiAlertCircle style={{ marginRight: 4, verticalAlign: 'middle' }} />
                                    Ver body completo
                                  </button>
                              </div>
                            ))
                          )}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}

function BotDetail({ period }: { period: string }) {
  const { data, isLoading } = useBotAnalytics(period)
  if (isLoading) return <div className={styles.loading}>Carregando...</div>
  if (!data) return null
  return (
    <>
      <div className={styles.grid}>
        <div className={styles.card}><div className={styles.cardValue}>{data.totalInteractions}</div><div className={styles.cardLabel}>Interações</div></div>
        <div className={styles.card}><div className={styles.cardValue}>{data.conversations}</div><div className={styles.cardLabel}>Conversas</div></div>
        <div className={styles.card}><div className={styles.cardValue}>{data.escalations}</div><div className={styles.cardLabel}>Escalações</div></div>
      </div>
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Interações por Dia</h2>
        <MiniMultiLineChart
          series={[
            { name: 'Total', color: '#6366f1', data: data.daily.map(d => ({ label: d.date, value: d.total })) },
            { name: 'Clientes', color: '#059669', data: data.daily.map(d => ({ label: d.date, value: d.from_customers })) },
            { name: 'Bot', color: '#d97706', data: data.daily.map(d => ({ label: d.date, value: d.from_bot })) },
          ]}
        />
        <table className={styles.table} style={{ marginTop: '0.75rem' }}>
          <thead><tr><th className={styles.th}>Data</th><th className={styles.th}>Total</th><th className={styles.th}>Clientes</th><th className={styles.th}>Bot</th></tr></thead>
          <tbody>{data.daily.slice(0, 30).map((d, i) => (
            <tr key={i}><td className={styles.td}>{d.date}</td><td className={styles.td}>{d.total}</td><td className={styles.td}>{d.from_customers}</td><td className={styles.td}>{d.from_bot}</td></tr>
          ))}</tbody>
        </table>
      </div>
    </>
  )
}

function BackofficeDetail({ period }: { period: string }) {
  const { data, isLoading } = useBackofficeAnalytics(period)
  if (isLoading) return <div className={styles.loading}>Carregando...</div>
  if (!data) return null
  return (
    <>
      <div className={styles.grid}>
        <div className={styles.card}><div className={styles.cardValue}>{data.openConversations}</div><div className={styles.cardLabel}>Conversas Abertas</div></div>
        <div className={styles.card}><div className={styles.cardValue}>{data.agentMessages}</div><div className={styles.cardLabel}>Msgs Atendentes</div></div>
      </div>
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Conversas por Status</h2>
        <MiniBarChart data={data.byStatus.map(s => ({ label: s.status, value: s.total }))} color="#f59e0b" />
        <table className={styles.table} style={{ marginTop: '0.75rem' }}>
          <thead><tr><th className={styles.th}>Status</th><th className={styles.th}>Total</th></tr></thead>
          <tbody>{data.byStatus.map((s, i) => (
            <tr key={i}><td className={styles.td}>{s.status}</td><td className={styles.td}>{s.total}</td></tr>
          ))}</tbody>
        </table>
      </div>
    </>
  )
}

function PostgresDetail({ period }: { period: string }) {
  const { data, isLoading } = usePostgresAnalytics(period)
  if (isLoading) return <div className={styles.loading}>Carregando...</div>
  if (!data || data.error) return <div className={styles.loading}>{data?.error || 'Indisponível'}</div>
  return (
    <>
      <div className={styles.grid}>
        <div className={styles.card}><div className={styles.cardValue}>{data.totalConnections}</div><div className={styles.cardLabel}>Conexões</div></div>
        <div className={styles.card}><div className={styles.cardValue}>{data.activeQueries}</div><div className={styles.cardLabel}>Consultas Ativas</div></div>
        <div className={styles.card}><div className={styles.cardValue}>{data.dbSizeGb}GB</div><div className={styles.cardLabel}>Tamanho</div></div>
        <div className={styles.card}><div className={styles.cardValue}>{data.cacheHitPct}%</div><div className={styles.cardLabel}>Cache Hit</div></div>
        <div className={styles.card}><div className={styles.cardValue}>{data.indexHitPct}%</div><div className={styles.cardLabel}>Index Hit</div></div>
        <div className={styles.card}><div className={styles.cardValue}>{data.commitPct}%</div><div className={styles.cardLabel}>Sucesso Transações</div></div>
        <div className={styles.card}><div className={styles.cardValue}>{data.commits}</div><div className={styles.cardLabel}>Commits</div></div>
        <div className={styles.card}><div className={styles.cardValue}>{data.rollbacks}</div><div className={styles.cardLabel}>Rollbacks</div></div>
        <div className={styles.card}><div className={styles.cardValue}>{data.totalDeadTuples}</div><div className={styles.cardLabel}>Tuples Mortos</div></div>
        <div className={styles.card}><div className={styles.cardValue}>{data.deadTuplePct}%</div><div className={styles.cardLabel}>% Mortos</div></div>
      </div>

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Taxas de Acerto e Sucesso</h2>
        <MiniBarChart
          data={[
            { label: 'Cache Hit', value: data.cacheHitPct },
            { label: 'Index Hit', value: data.indexHitPct },
            { label: 'Sucesso Transações', value: data.commitPct },
            { label: '% Tuples Mortos', value: data.deadTuplePct },
          ]}
          color="#336791"
          valueSuffix="%"
        />
      </div>

      {data.topTables?.length > 0 && (
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Maiores Tabelas</h2>
          <MiniBarChart
            data={data.topTables.map((t: any) => ({ label: t.tableName, value: t.totalSizeMb }))}
            color="#336791"
            valueSuffix="MB"
          />
          <table className={styles.table} style={{ marginTop: '0.75rem' }}>
            <thead><tr><th className={styles.th}>Tabela</th><th className={styles.th}>Tamanho</th><th className={styles.th}>Linhas Vivas</th><th className={styles.th}>Linhas Mortas</th></tr></thead>
            <tbody>{data.topTables.map((t: any, i: number) => (
              <tr key={i}><td className={styles.td}>{t.tableName}</td><td className={styles.td}>{t.totalSizeMb}MB</td><td className={styles.td}>{t.liveRows}</td><td className={styles.td}>{t.deadRows}</td></tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </>
  )
}

function RedisDetail({ period }: { period: string }) {
  const { data, isLoading } = useRedisAnalytics(period)
  if (isLoading) return <div className={styles.loading}>Carregando...</div>
  if (!data || data.error) return <div className={styles.loading}>{data?.error || 'Indisponível'}</div>
  return (
    <>
      <div className={styles.grid}>
        <div className={styles.card}><div className={styles.cardValue}>{data.usedMemoryHuman || '-'}</div><div className={styles.cardLabel}>Memória Usada</div></div>
        <div className={styles.card}><div className={styles.cardValue}>{data.usedMemoryPeakHuman || '-'}</div><div className={styles.cardLabel}>Pico</div></div>
        <div className={styles.card}><div className={styles.cardValue}>{data.hitRate}%</div><div className={styles.cardLabel}>Hit Rate</div></div>
        <div className={styles.card}><div className={styles.cardValue}>{data.memFragmentationRatio.toFixed(2)}</div><div className={styles.cardLabel}>Fragmentação</div></div>
        <div className={styles.card}><div className={styles.cardValue}>{data.connectedClients}</div><div className={styles.cardLabel}>Clientes</div></div>
        <div className={styles.card}><div className={styles.cardValue}>{data.blockedClients}</div><div className={styles.cardLabel}>Bloqueados</div></div>
        <div className={styles.card}><div className={styles.cardValue}>{data.totalKeys}</div><div className={styles.cardLabel}>Chaves</div></div>
        <div className={styles.card}><div className={styles.cardValue}>{data.totalExpires}</div><div className={styles.cardLabel}>Com Expiração</div></div>
        <div className={styles.card}><div className={styles.cardValue}>{data.commandsProcessed}</div><div className={styles.cardLabel}>Comandos</div></div>
        <div className={styles.card}><div className={styles.cardValue}>{data.uptimeDays}d</div><div className={styles.cardLabel}>Uptime</div></div>
        <div className={styles.card}><div className={styles.cardValue}>{data.version}</div><div className={styles.cardLabel}>Versão</div></div>
        <div className={styles.card}><div className={styles.cardValue}>{data.role}</div><div className={styles.cardLabel}>Role</div></div>
      </div>

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Hit Rate e Fragmentação</h2>
        <MiniBarChart
          data={[
            { label: 'Hit Rate', value: data.hitRate },
            { label: 'Fragmentação', value: Number(data.memFragmentationRatio.toFixed(2)) },
          ]}
          color="#dc2626"
        />
      </div>

      {data.keyspace && Object.keys(data.keyspace).length > 0 && (
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Keyspace</h2>
          <MiniBarChart
            data={Object.entries(data.keyspace).map(([db, info]: any) => ({ label: db, value: info.keys }))}
            color="#dc2626"
          />
          <table className={styles.table} style={{ marginTop: '0.75rem' }}>
            <thead><tr><th className={styles.th}>DB</th><th className={styles.th}>Chaves</th><th className={styles.th}>Expira em</th><th className={styles.th}>TTL Médio</th></tr></thead>
            <tbody>{Object.entries(data.keyspace).map(([db, info]: any) => (
              <tr key={db}><td className={styles.td}>{db}</td><td className={styles.td}>{info.keys}</td><td className={styles.td}>{info.expires}</td><td className={styles.td}>{info.avgTtl > 0 ? `${(info.avgTtl / 1000).toFixed(0)}s` : '-'}</td></tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </>
  )
}

function EvolutionDetail({ period }: { period: string }) {
  const { data, isLoading } = useEvolutionAnalytics(period)
  if (isLoading) return <div className={styles.loading}>Carregando...</div>
  if (!data || data.error) return <div className={styles.loading}>{data?.error || 'Indisponível'}</div>
  return (
    <>
      <div className={styles.grid}>
        <div className={styles.card}><div className={styles.cardValue}>{data.instances}</div><div className={styles.cardLabel}>Instâncias</div></div>
      </div>
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Instâncias Ativas</h2>
        <MiniBarChart data={[{ label: 'Instâncias', value: data.instances }]} color="#8b5cf6" />
      </div>
    </>
  )
}

const detailComponents: Record<string, React.FC<{ period: string }>> = {
  website: WebsiteDetail,
  server: ServerDetail,
  bot: BotDetail,
  backoffice: BackofficeDetail,
  postgres: PostgresDetail,
  redis: RedisDetail,
  evolution: EvolutionDetail,
}

const titles: Record<string, string> = {
  website: 'Website - Analytics',
  server: 'Evianto Server - Analytics',
  bot: 'WhatsApp Bot - Analytics',
  backoffice: 'Backoffice - Analytics',
  postgres: 'PostgreSQL - Analytics',
  redis: 'Redis - Analytics',
  evolution: 'Evolution API - Analytics',
}

const icons: Record<string, React.ReactNode> = {
  website: <FiGlobe />, server: <FiServer />, bot: <BsWhatsapp />, backoffice: <MdHeadphones />,
  postgres: <FiDatabase />, redis: <SiRedis />, evolution: <FiActivity />,
}

const AnalyticsDetailPage: React.FC = () => {
  const { platform } = useParams<{ platform: string }>()
  const navigate = useNavigate()
  const [period, setPeriod] = useState('7d')

  const DetailComp = platform ? detailComponents[platform] : null
  if (!DetailComp) {
    return (
      <div className={styles.page}>
        <div className={styles.back} onClick={() => navigate('/analytics')}><FiArrowLeft /> Voltar</div>
        <p>Plataforma não encontrada</p>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <div className={styles.back} onClick={() => navigate('/platform-status')}><FiArrowLeft /> Voltar</div>
      <div className={styles.header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {platform && <span style={{ fontSize: '1.5rem' }}>{icons[platform]}</span>}
          <h1 className={styles.title}>{platform ? titles[platform] || platform : ''}</h1>
        </div>
        <select className={styles.periodSelect} value={period} onChange={e => setPeriod(e.target.value)}>
          {PERIODS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>
      <DetailComp period={period} />
    </div>
  )
}

export default AnalyticsDetailPage
