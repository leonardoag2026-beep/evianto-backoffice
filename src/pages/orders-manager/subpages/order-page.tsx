import { useParams, useNavigate } from 'react-router-dom';
import { css } from '@emotion/css';
import {
  FaArrowLeft,
  FaShoppingBag,
  FaUser,
  FaCalendarAlt,
  FaMoneyBillWave,
  FaTag,
  FaTicketAlt,
  FaQrcode,
  FaEye,
  FaDownload,
} from 'react-icons/fa';
import { useOrder } from '../../../modules/orders-manager/hooks/orders-manager.hooks';
import axiosInstance from '../../../api/axiosInstance';

const styles = {
  backButton: css`
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    background: white;
    border: 1px solid var(--neutral-200);
    border-radius: 0.5rem;
    cursor: pointer;
    font-size: 0.875rem;
    color: var(--neutral-600);
    margin-bottom: 1.5rem;
    transition: all 0.15s ease;

    &:hover {
      background: var(--neutral-50);
      border-color: var(--neutral-300);
    }
  `,

  loading: css`
    text-align: center;
    padding: 3rem;
    color: var(--neutral-500);
  `,

  error: css`
    text-align: center;
    padding: 3rem;
    color: #dc2626;
  `,

  card: css`
    background: white;
    border-radius: 0.75rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    overflow: hidden;
  `,

  cardHeader: css`
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.5rem;
    background: var(--neutral-50);
    border-bottom: 1px solid var(--neutral-200);
    flex-wrap: wrap;
    gap: 0.75rem;
  `,

  cardTitle: css`
    font-size: 1.25rem;
    font-weight: 600;
    color: var(--neutral-800);
    margin: 0;
    display: flex;
    align-items: center;
    gap: 0.75rem;
  `,

  orderId: css`
    font-family: monospace;
    font-size: 0.85rem;
    color: var(--neutral-500);
    font-weight: 400;
  `,

  statusBadge: (status: string) => css`
    display: inline-flex;
    align-items: center;
    padding: 0.35rem 0.85rem;
    border-radius: 999px;
    font-size: 0.8rem;
    font-weight: 600;

    ${
      status === 'success'
        ? 'background: #d1fae5; color: #065f46;'
        : status === 'canceled'
        ? 'background: #fee2e2; color: #991b1b;'
        : 'background: #fef3c7; color: #92400e;'
    }
  `,

  contentGrid: css`
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1.5rem;
    padding: 1.5rem;

    @media (max-width: 640px) {
      grid-template-columns: 1fr;
    }
  `,

  infoSection: css`
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  `,

  sectionTitle: css`
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--neutral-500);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 0.25rem;
  `,

  infoRow: css`
    display: flex;
    align-items: center;
    gap: 0.75rem;
    font-size: 0.9rem;
    color: var(--neutral-700);

    svg {
      color: var(--neutral-400);
      font-size: 0.9rem;
      flex-shrink: 0;
    }
  `,

  infoValue: css`
    font-weight: 500;
    color: var(--neutral-800);
  `,

  itemsSection: css`
    padding: 1.5rem;
    border-top: 1px solid var(--neutral-200);
  `,

  itemsTable: css`
    width: 100%;
    border-collapse: collapse;

    th {
      text-align: left;
      padding: 0.5rem 0.75rem;
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--neutral-500);
      border-bottom: 2px solid var(--neutral-200);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    td {
      padding: 0.5rem 0.75rem;
      border-bottom: 1px solid var(--neutral-100);
      font-size: 0.875rem;
      color: var(--neutral-700);
    }
  `,

  totalRow: css`
    font-weight: 600;
    color: var(--neutral-800);

    td {
      border-bottom: none;
      padding-top: 0.75rem;
    }
  `,

  ticketsSection: css`
    padding: 1.5rem;
    border-top: 1px solid var(--neutral-200);
  `,

  ticketCard: css`
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 0.75rem 1rem;
    background: var(--neutral-50);
    border-radius: 0.5rem;
    border: 1px solid var(--neutral-200);
    margin-bottom: 0.5rem;

    &:last-child {
      margin-bottom: 0;
    }
  `,

  ticketIcon: css`
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2.5rem;
    height: 2.5rem;
    background: var(--primary-100);
    color: var(--primary-600);
    border-radius: 0.5rem;
    flex-shrink: 0;
  `,

  ticketInfo: css`
    flex: 1;
    min-width: 0;
  `,

  ticketCode: css`
    font-family: monospace;
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--neutral-800);
  `,

  ticketType: css`
    font-size: 0.8rem;
    color: var(--neutral-500);
  `,

  ticketSeat: css`
    font-size: 0.8rem;
    color: var(--neutral-500);
  `,

  ticketStatusBadge: (status: string) => css`
    display: inline-flex;
    align-items: center;
    padding: 0.2rem 0.5rem;
    border-radius: 999px;
    font-size: 0.7rem;
    font-weight: 600;

    ${
      status === 'issued'
        ? 'background: #d1fae5; color: #065f46;'
        : status === 'used'
        ? 'background: #dbeafe; color: #1e40af;'
        : 'background: #fee2e2; color: #991b1b;'
    }
  `,

  invoiceSection: css`
    padding: 1.5rem;
    border-top: 1px solid var(--neutral-200);
  `,

  invoiceTitle: css`
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--neutral-500);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 0.75rem;
  `,

  invoiceContent: css`
    font-size: 0.85rem;
    color: var(--neutral-600);
    white-space: pre-wrap;
    background: var(--neutral-50);
    padding: 1rem;
    border-radius: 0.5rem;
    font-family: monospace;
  `,

  guestInfo: css`
    font-size: 0.85rem;
    color: var(--neutral-500);
    font-style: italic;
  `,

  downloadButton: css`
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2rem;
    height: 2rem;
    border: none;
    border-radius: 0.375rem;
    background: var(--primary-100);
    color: var(--primary-600);
    cursor: pointer;
    transition: all 0.15s ease;
    flex-shrink: 0;

    &:hover {
      background: var(--primary-200);
      transform: scale(1.05);
    }

    svg {
      font-size: 0.85rem;
    }
  `,
};

const getStatusText = (status: string) => {
  switch (status) {
    case 'success': return 'Sucesso';
    case 'canceled': return 'Cancelado';
    case 'pending': return 'Pendente';
    default: return status;
  }
};

const getTicketStatusText = (status: string) => {
  switch (status) {
    case 'issued': return 'Emitido';
    case 'used': return 'Utilizado';
    case 'revoked': return 'Cancelado';
    default: return status;
  }
};

export default function OrderPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { data: order, isLoading, error } = useOrder(orderId);

  if (isLoading) {
    return <div className={styles.loading}>Carregando pedido...</div>;
  }

  if (error || !order) {
    return <div className={styles.error}>Pedido não encontrado.</div>;
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCurrency = (value: string) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(parseFloat(value));
  };

  const totalItems = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <button className={styles.backButton} onClick={() => navigate('/orders')}>
        <FaArrowLeft /> Voltar para Pedidos
      </button>

      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <div>
            <h2 className={styles.cardTitle}>
              <FaShoppingBag />
              Pedido
              <span className={styles.orderId}>#{order.id.substring(0, 8)}</span>
            </h2>
          </div>
          <span className={styles.statusBadge(order.status)}>
            {getStatusText(order.status)}
          </span>
        </div>

        <div className={styles.contentGrid}>
          <div className={styles.infoSection}>
            <div className={styles.sectionTitle}>Cliente</div>
            {order.customer ? (
              <>
                <div className={styles.infoRow}>
                  <FaUser />
                  <span>UUID: <span className={styles.infoValue}>{order.customer.uuid}</span></span>
                </div>
                <div className={styles.infoRow}>
                  <FaTag />
                  <span>Email: <span className={styles.infoValue}>{order.customer.email}</span></span>
                </div>
              </>
            ) : order.guestInfo ? (
              <>
                <div className={styles.guestInfo}>Cliente convidado (sem conta)</div>
                <div className={styles.infoRow}>
                  <FaTag />
                  <span>Email: <span className={styles.infoValue}>{order.guestInfo.email || '—'}</span></span>
                </div>
                {order.guestInfo.name && (
                  <div className={styles.infoRow}>
                    <FaUser />
                    <span>Nome: <span className={styles.infoValue}>{order.guestInfo.name}</span></span>
                  </div>
                )}
              </>
            ) : (
              <div className={styles.guestInfo}>Nenhum dado de cliente disponível</div>
            )}
            {order.wasGuestInitially && (
              <div className={styles.guestInfo}>🛒 Pedido iniciado como convidado</div>
            )}
          </div>

          <div className={styles.infoSection}>
            <div className={styles.sectionTitle}>Pagamento</div>
            <div className={styles.infoRow}>
              <FaMoneyBillWave />
              <span>Total: <span className={styles.infoValue}>{formatCurrency(order.totalAmount)}</span></span>
            </div>
            <div className={styles.infoRow}>
              <FaCalendarAlt />
              <span>Criado em: <span className={styles.infoValue}>{formatDate(order.createdAt)}</span></span>
            </div>
            {order.paidAt && (
              <div className={styles.infoRow}>
                <FaCalendarAlt />
                <span>Pago em: <span className={styles.infoValue}>{formatDate(order.paidAt)}</span></span>
              </div>
            )}
          </div>
        </div>

        <div className={styles.itemsSection}>
          <div className={styles.sectionTitle} style={{ marginBottom: '0.75rem' }}>
            Itens do Pedido ({totalItems})
          </div>
          <table className={styles.itemsTable}>
            <thead>
              <tr>
                <th>Tipo</th>
                <th>Nome</th>
                <th>Qtd</th>
                <th>Preço Unit.</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, idx) => {
                const subtotal = (parseFloat(item.unitPrice) * item.quantity).toFixed(2);
                return (
                  <tr key={idx}>
                    <td>{item.itemType}</td>
                    <td>{item.name}</td>
                    <td>{item.quantity}</td>
                    <td>{formatCurrency(item.unitPrice)}</td>
                    <td>{formatCurrency(subtotal)}</td>
                  </tr>
                );
              })}
              <tr className={styles.totalRow}>
                <td colSpan={4} style={{ textAlign: 'right' }}>Total</td>
                <td>{formatCurrency(order.totalAmount)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {order.tickets && order.tickets.length > 0 && (
          <div className={styles.ticketsSection}>
            <div className={styles.sectionTitle} style={{ marginBottom: '0.75rem' }}>
              Ingressos ({order.tickets.length})
            </div>
            {order.tickets.map((ticket) => (
              <div key={ticket.id} className={styles.ticketCard}>
                <div className={styles.ticketIcon}>
                  <FaTicketAlt />
                </div>
                <div className={styles.ticketInfo}>
                  <div className={styles.ticketCode}>
                    <FaQrcode style={{ marginRight: '0.35rem', fontSize: '0.75rem' }} />
                    {ticket.code}
                  </div>
                  <div className={styles.ticketType}>{ticket.ticketType}</div>
                  <div className={styles.ticketSeat}>
                    {ticket.seatZone} &gt; {ticket.seatRow}{ticket.seatColumn} — {formatDate(ticket.issuedAt)}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <span className={styles.ticketStatusBadge(ticket.status)}>
                    {getTicketStatusText(ticket.status)}
                  </span>
                  <button
                    className={styles.downloadButton}
                    onClick={() => {
                      const base = axiosInstance.defaults.baseURL || '';
                      window.open(`${base}/backoffice/tickets/${ticket.id}/image`, '_blank');
                    }}
                    title="Visualizar Ingresso"
                  >
                    <FaEye />
                  </button>
                  <button
                    className={styles.downloadButton}
                    onClick={async () => {
                      try {
                        const base = axiosInstance.defaults.baseURL || '';
                        const url = `${base}/backoffice/tickets/${ticket.id}/image`;
                        const response = await axiosInstance.get(url, { responseType: 'blob' });
                        const blob = new Blob([response.data], { type: 'image/jpeg' });
                        const link = document.createElement('a');
                        link.href = URL.createObjectURL(blob);
                        link.download = `ingresso-${ticket.code}.jpg`;
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                        URL.revokeObjectURL(link.href);
                      } catch (err) {
                        console.error('Erro ao baixar ingresso:', err);
                        alert('Erro ao baixar ingresso. Tente novamente.');
                      }
                    }}
                    title="Baixar Ingresso"
                  >
                    <FaDownload />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {order.invoice && Object.keys(order.invoice).length > 0 && (
          <div className={styles.invoiceSection}>
            <div className={styles.invoiceTitle}>Dados da Fatura</div>
            <pre className={styles.invoiceContent}>
              {JSON.stringify(order.invoice, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </>
  );
}
