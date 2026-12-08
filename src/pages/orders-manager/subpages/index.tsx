import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { css, cx } from '@emotion/css';
import {
  FaSearch,
  FaTimes,
  FaEye,
  FaChevronLeft,
  FaChevronRight,
  FaShoppingBag,
  FaFilter,
} from 'react-icons/fa';
import { useOrders, type OrdersFilters } from '../../../modules/orders-manager/hooks/orders-manager.hooks';

const LIMIT = 20;

const styles = {
  header: css`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.5rem;
    gap: 1rem;
    flex-wrap: wrap;
  `,

  headerContent: css`
    flex: 1;
    min-width: 0;
  `,

  title: css`
    font-size: var(--fs-700);
    color: var(--neutral-800);
    margin-bottom: var(--spacing-xs);

    @media (max-width: 640px) {
      font-size: var(--fs-500);
    }
  `,

  subtitle: css`
    font-size: var(--fs-400);
    color: var(--neutral-400);

    @media (max-width: 640px) {
      font-size: var(--fs-350);
    }
  `,

  filtersContainer: css`
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    margin-bottom: 1.5rem;

    @media (max-width: 640px) {
      flex-direction: column;
    }
  `,

  searchContainer: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 0.75rem;
    background: white;
    border: 1px solid var(--neutral-200);
    border-radius: 0.5rem;
    flex: 1;
    min-width: 200px;

    &:focus-within {
      border-color: var(--primary-400);
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }

    svg {
      color: var(--neutral-400);
      flex-shrink: 0;
    }
  `,

  searchInput: css`
    flex: 1;
    border: none;
    outline: none;
    font-size: 0.85rem;
    color: var(--neutral-700);
    background: transparent;

    &::placeholder {
      color: var(--neutral-400);
    }
  `,

  clearButton: css`
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    background: transparent;
    color: var(--neutral-400);
    cursor: pointer;
    padding: 0.15rem;
    border-radius: 50%;

    &:hover {
      color: var(--neutral-600);
      background: var(--neutral-100);
    }
  `,

  select: css`
    padding: 0.5rem 0.75rem;
    border: 1px solid var(--neutral-200);
    border-radius: 0.5rem;
    font-size: 0.85rem;
    color: var(--neutral-700);
    background: white;
    min-width: 140px;
    cursor: pointer;

    &:focus {
      border-color: var(--primary-400);
      outline: none;
    }
  `,

  dateInput: css`
    padding: 0.5rem 0.75rem;
    border: 1px solid var(--neutral-200);
    border-radius: 0.5rem;
    font-size: 0.85rem;
    color: var(--neutral-700);
    background: white;

    &:focus {
      border-color: var(--primary-400);
      outline: none;
    }
  `,

  tableContainer: css`
    width: 100%;
    max-width: 100%;
    overflow: hidden;
    border-radius: 0.5rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  `,

  table: css`
    width: 100%;
    border-collapse: collapse;
    background-color: white;
    table-layout: fixed;

    th {
      padding: 0.75rem 1rem;
      text-align: left;
      font-weight: 600;
      font-size: 0.8rem;
      color: var(--neutral-500);
      background: var(--neutral-50);
      border-bottom: 2px solid var(--neutral-200);
      text-transform: uppercase;
      letter-spacing: 0.04em;
      white-space: nowrap;
    }

    td {
      padding: 0.75rem 1rem;
      border-bottom: 1px solid var(--neutral-100);
      font-size: 0.875rem;
      color: var(--neutral-700);
      vertical-align: middle;
    }
  `,

  clickableRow: css`
    cursor: pointer;
    transition: background-color 0.15s ease;

    &:hover {
      background-color: var(--primary-50);
    }
  `,

  orderId: css`
    font-family: monospace;
    font-size: 0.8rem;
    color: var(--neutral-500);
  `,

  customerEmail: css`
    max-width: 200px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: 500;
    color: var(--neutral-700);
  `,

  statusBadge: (status: string) => css`
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.2rem 0.6rem;
    border-radius: 999px;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: capitalize;

    ${
      status === 'success'
        ? 'background: #d1fae5; color: #065f46;'
        : status === 'canceled'
        ? 'background: #fee2e2; color: #991b1b;'
        : 'background: #fef3c7; color: #92400e;'
    }
  `,

  totalAmount: css`
    font-weight: 600;
    color: var(--neutral-800);
  `,

  dateCell: css`
    font-size: 0.8rem;
    color: var(--neutral-500);
    white-space: nowrap;
  `,

  itemsCount: css`
    font-size: 0.8rem;
    color: var(--neutral-500);
  `,

  viewButton: css`
    display: inline-flex;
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

    &:hover {
      background: var(--primary-200);
      transform: scale(1.05);
    }
  `,

  emptyState: css`
    text-align: center;
    padding: 3rem;
    color: var(--neutral-400);

    svg {
      font-size: 2.5rem;
      margin-bottom: 1rem;
      opacity: 0.4;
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

  pagination: css`
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.75rem 1rem;
    background: var(--neutral-50);
    border-top: 1px solid var(--neutral-200);
    flex-wrap: wrap;
    gap: 0.5rem;

    @media (max-width: 480px) {
      flex-direction: column;
      text-align: center;
    }
  `,

  paginationInfo: css`
    font-size: 0.85rem;
    color: var(--neutral-500);
  `,

  paginationControls: css`
    display: flex;
    align-items: center;
    gap: 0.25rem;
  `,

  paginationButton: css`
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0.4rem 0.8rem;
    border: 1px solid var(--neutral-200);
    background: white;
    border-radius: 0.375rem;
    cursor: pointer;
    font-size: 0.85rem;
    color: var(--neutral-600);
    transition: all 0.15s ease;

    &:hover:not(:disabled) {
      background: var(--primary-50);
      border-color: var(--primary-300);
      color: var(--primary-600);
    }

    &:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }
  `,

  pageInfo: css`
    font-size: 0.85rem;
    color: var(--neutral-600);
    padding: 0 0.5rem;
  `,

  mobileCards: css`
    display: none;

    @media (max-width: 640px) {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
  `,

  filterChip: css`
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.35rem 0.7rem;
    border: 1px solid var(--neutral-200);
    border-radius: 999px;
    background: white;
    font-size: 0.8rem;
    color: var(--neutral-600);
    cursor: pointer;
    transition: all 0.15s ease;
    white-space: nowrap;

    &:hover {
      border-color: var(--primary-300);
      background: var(--primary-50);
    }
  `,

  dropdownToggle: css`
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.4rem 0.85rem;
    border: 1px dashed var(--neutral-300);
    border-radius: 0.5rem;
    background: transparent;
    font-size: 0.8rem;
    color: var(--neutral-500);
    cursor: pointer;
    transition: all 0.15s ease;
    white-space: nowrap;

    &:hover {
      border-color: var(--primary-400);
      color: var(--primary-600);
      background: var(--primary-50);
    }
  `,

  dropdownMenu: css`
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    right: 0;
    min-width: 180px;
    background: white;
    border: 1px solid var(--neutral-200);
    border-radius: 0.5rem;
    box-shadow: 0 4px 12px rgba(0,0,0,0.12);
    z-index: 100;
    overflow: hidden;
  `,

  dropdownItem: css`
    display: block;
    width: 100%;
    padding: 0.6rem 1rem;
    border: none;
    background: transparent;
    font-size: 0.85rem;
    color: var(--neutral-700);
    cursor: pointer;
    text-align: left;
    transition: background 0.1s ease;

    &:hover {
      background: var(--primary-50);
    }

    &:not(:last-child) {
      border-bottom: 1px solid var(--neutral-100);
    }
  `,

  dropdownEmpty: css`
    padding: 0.6rem 1rem;
    font-size: 0.8rem;
    color: var(--neutral-400);
    text-align: center;
  `,

  chip: css`
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.25rem 0.5rem 0.25rem 0.3rem;
    background: var(--primary-50);
    border: 1px solid var(--primary-200);
    border-radius: 999px;
    font-size: 0.8rem;
    color: var(--primary-700);
    font-weight: 500;
  `,

  chipExcluded: css`
    background: #fef2f2;
    border-color: #fecaca;
    color: #991b1b;
    text-decoration: line-through;
  `,

  chipToggle: css`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.2rem;
    height: 1.2rem;
    border: none;
    border-radius: 50%;
    background: transparent;
    color: inherit;
    font-size: 0.7rem;
    cursor: pointer;
    transition: all 0.1s ease;
    padding: 0;
    line-height: 1;

    &:hover {
      background: rgba(0,0,0,0.08);
      transform: scale(1.15);
    }
  `,

  chipRemove: css`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1rem;
    height: 1rem;
    border: none;
    border-radius: 50%;
    background: transparent;
    color: var(--neutral-400);
    cursor: pointer;
    font-size: 0.6rem;
    transition: all 0.1s ease;
    padding: 0;
    margin-left: 0.1rem;

    &:hover {
      background: rgba(0,0,0,0.1);
      color: var(--neutral-600);
    }

    svg {
      width: 0.6rem;
      height: 0.6rem;
    }
  `,

  desktopTable: css`
    display: table;

    @media (max-width: 640px) {
      display: none;
    }
  `,

  mobileCard: css`
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    padding: 0.75rem;
    background: white;
    border: 1px solid var(--neutral-200);
    border-radius: 0.5rem;
    cursor: pointer;

    &:hover {
      border-color: var(--primary-300);
    }
  `,

  mobileCardRow: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.85rem;
    color: var(--neutral-700);

    svg {
      color: var(--neutral-400);
      font-size: 0.75rem;
      flex-shrink: 0;
    }
  `,

  filterGroup: css`
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    min-width: 0;
    position: relative;
  `,

  filterLabel: css`
    font-size: 0.7rem;
    font-weight: 600;
    color: var(--neutral-500);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  `,

  paymentInput: css`
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.25rem;
    padding: 0.35rem 0.5rem;
    background: white;
    border: 1px solid var(--neutral-200);
    border-radius: 0.5rem;
    min-height: 2.2rem;
    cursor: text;
    transition: border-color 0.15s ease;
    min-width: 240px;
    position: relative;

    &:focus-within {
      border-color: var(--primary-400);
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }
  `,

  paymentInputPlaceholder: css`
    font-size: 0.85rem;
    color: var(--neutral-400);
    user-select: none;
  `,

  inlineChip: css`
    display: inline-flex;
    align-items: center;
    gap: 0.2rem;
    padding: 0.15rem 0.3rem 0.15rem 0.2rem;
    background: var(--primary-50);
    border: 1px solid var(--primary-200);
    border-radius: 0.3rem;
    font-size: 0.75rem;
    color: var(--primary-700);
    font-weight: 500;
    line-height: 1.2;
  `,

  inlineChipExcluded: css`
    background: #fef2f2;
    border-color: #fecaca;
    color: #991b1b;
    text-decoration: line-through;
  `,

  inlineChipToggle: css`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: none;
    background: transparent;
    color: inherit;
    font-size: 0.65rem;
    cursor: pointer;
    padding: 0;
    width: 1rem;
    height: 1rem;
    border-radius: 50%;
    line-height: 1;

    &:hover {
      background: rgba(0,0,0,0.08);
    }
  `,

  inlineChipRemove: css`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: none;
    background: transparent;
    color: var(--neutral-400);
    cursor: pointer;
    padding: 0;
    width: 0.9rem;
    height: 0.9rem;
    border-radius: 50%;
    font-size: 0.55rem;

    &:hover {
      background: rgba(0,0,0,0.1);
      color: var(--neutral-600);
    }
  `,

  dropdownArrow: css`
    margin-left: auto;
    font-size: 0.65rem;
    color: var(--neutral-400);
    flex-shrink: 0;
    cursor: pointer;
    padding: 0.2rem;

    &:hover {
      color: var(--neutral-600);
    }
  `,

  filterRow: css`
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: flex-start;
    margin-bottom: 1rem;

    @media (max-width: 640px) {
      flex-direction: column;
      gap: 0.75rem;
    }
  `,
};

const STATUS_OPTIONS = [
  { value: '', label: 'Todos os status' },
  { value: 'pending', label: 'Pendente' },
  { value: 'success', label: 'Sucesso' },
  { value: 'canceled', label: 'Cancelado' },
] as const;

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  pix: 'Pix',
  credit_card: 'Cartão Crédito',
  debit_card: 'Cartão Débito',
  balance: 'Saldo',
};

const PAYMENT_METHODS = ['pix', 'credit_card', 'debit_card', 'balance'] as const;

function getPaymentMethodLabel(method: string): string {
  return PAYMENT_METHOD_LABELS[method] || method;
}

export default function OrdersManagerIndex() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedPaymentMethods, setSelectedPaymentMethods] = useState<string[]>([]);
  const [excludedPaymentMethods, setExcludedPaymentMethods] = useState<string[]>([]);
  const [paymentDropdownOpen, setPaymentDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setPaymentDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const filters: OrdersFilters = {
    page,
    limit: LIMIT,
  };

  if (statusFilter) filters.status = statusFilter as any;
  if (debouncedSearch) filters.customerEmail = debouncedSearch;
  if (startDate) filters.startDate = startDate + 'T00:00:00.000Z';
  if (endDate) filters.endDate = endDate + 'T23:59:59.999Z';
  if (selectedPaymentMethods.length > 0) filters.paymentMethod = selectedPaymentMethods.join(',');
  if (excludedPaymentMethods.length > 0) filters.excludePaymentMethod = excludedPaymentMethods.join(',');

  const { data, isLoading, error } = useOrders(filters);

  const handleClearSearch = useCallback(() => {
    setSearch('');
    setDebouncedSearch('');
    setPage(1);
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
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

  const getStatusText = (status: string) => {
    switch (status) {
      case 'success': return 'Sucesso';
      case 'canceled': return 'Cancelado';
      case 'pending': return 'Pendente';
      default: return status;
    }
  };

  const truncateUuid = (uuid: string) => uuid.substring(0, 8) + '…';

  return (
    <>
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <h1 className={styles.title}>Pedidos</h1>
          <p className={styles.subtitle}>Gerencie todos os pedidos do sistema</p>
        </div>
      </div>

      <div className={styles.filterRow}>
        <div className={styles.filterGroup}>
          <label className={styles.filterLabel}>Cliente</label>
          <div className={styles.searchContainer}>
            <FaSearch />
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Buscar por email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button className={styles.clearButton} onClick={handleClearSearch}>
                <FaTimes />
              </button>
            )}
          </div>
        </div>

        <div className={styles.filterGroup}>
          <label className={styles.filterLabel}>Status</label>
          <select
            className={styles.select}
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        <div className={styles.filterGroup}>
          <label className={styles.filterLabel}>Data inicial</label>
          <input
            type="date"
            className={styles.dateInput}
            value={startDate}
            onChange={(e) => { setStartDate(e.target.value); setPage(1); }}
          />
        </div>

        <div className={styles.filterGroup}>
          <label className={styles.filterLabel}>Data final</label>
          <input
            type="date"
            className={styles.dateInput}
            value={endDate}
            onChange={(e) => { setEndDate(e.target.value); setPage(1); }}
          />
        </div>
      </div>

      <div className={styles.filterRow}>
        <div className={styles.filterGroup} ref={dropdownRef}>
          <label className={styles.filterLabel}>Método de pagamento</label>
          <div
            className={styles.paymentInput}
            onClick={() => setPaymentDropdownOpen((prev) => !prev)}
          >
            {selectedPaymentMethods.length === 0 && excludedPaymentMethods.length === 0 && (
              <span className={styles.paymentInputPlaceholder}>Clique para adicionar...</span>
            )}
            {selectedPaymentMethods.map((method) => (
              <span key={method} className={styles.inlineChip}>
                <button
                  className={styles.inlineChipToggle}
                  onClick={(e) => {
                    e.stopPropagation();
                    setPage(1);
                    setSelectedPaymentMethods((prev) => prev.filter((m) => m !== method));
                    setExcludedPaymentMethods((prev) => [...prev, method]);
                  }}
                >
                  ✓
                </button>
                {getPaymentMethodLabel(method)}
                <button
                  className={styles.inlineChipRemove}
                  onClick={(e) => {
                    e.stopPropagation();
                    setPage(1);
                    setSelectedPaymentMethods((prev) => prev.filter((m) => m !== method));
                  }}
                >
                  ✕
                </button>
              </span>
            ))}
            {excludedPaymentMethods.map((method) => (
              <span key={method} className={cx(styles.inlineChip, styles.inlineChipExcluded)}>
                <button
                  className={styles.inlineChipToggle}
                  onClick={(e) => {
                    e.stopPropagation();
                    setPage(1);
                    setExcludedPaymentMethods((prev) => prev.filter((m) => m !== method));
                    setSelectedPaymentMethods((prev) => [...prev, method]);
                  }}
                >
                  ⊘
                </button>
                {getPaymentMethodLabel(method)}
                <button
                  className={styles.inlineChipRemove}
                  onClick={(e) => {
                    e.stopPropagation();
                    setPage(1);
                    setExcludedPaymentMethods((prev) => prev.filter((m) => m !== method));
                  }}
                >
                  ✕
                </button>
              </span>
            ))}
            {(selectedPaymentMethods.length > 0 || excludedPaymentMethods.length > 0) && (
              <button
                className={styles.dropdownArrow}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedPaymentMethods([]);
                  setExcludedPaymentMethods([]);
                  setPage(1);
                }}
                title="Limpar filtros de pagamento"
              >
                ✕ limpar
              </button>
            )}
            <span className={styles.dropdownArrow}>▼</span>
          </div>

          {paymentDropdownOpen && (
            <div className={styles.dropdownMenu}>
              {PAYMENT_METHODS.filter(
                (m) => !selectedPaymentMethods.includes(m) && !excludedPaymentMethods.includes(m)
              ).map((method) => (
                <button
                  key={method}
                  className={styles.dropdownItem}
                  onClick={() => {
                    setSelectedPaymentMethods((prev) => [...prev, method]);
                    setPaymentDropdownOpen(false);
                    setPage(1);
                  }}
                >
                  {getPaymentMethodLabel(method)}
                </button>
              ))}
              {PAYMENT_METHODS.filter(
                (m) => !selectedPaymentMethods.includes(m) && !excludedPaymentMethods.includes(m)
              ).length === 0 && (
                <div className={styles.dropdownEmpty}>Todos os métodos já adicionados</div>
              )}
            </div>
          )}
        </div>
      </div>

      {isLoading && <div className={styles.loading}>Carregando pedidos...</div>}

      {error && <div className={styles.error}>Erro ao carregar pedidos. Tente novamente.</div>}

      {data && data.orders.length === 0 && (
        <div className={styles.emptyState}>
          <FaShoppingBag />
          <p>Nenhum pedido encontrado.</p>
        </div>
      )}

      {data && data.orders.length > 0 && (
        <>
          {/* Desktop table */}
          <div className={styles.desktopTable}>
            <div className={styles.tableContainer}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th style={{ width: '14%' }}>ID</th>
                    <th style={{ width: '24%' }}>Cliente</th>
                    <th style={{ width: '10%' }}>Itens</th>
                    <th style={{ width: '14%' }}>Total</th>
                    <th style={{ width: '12%' }}>Status</th>
                    <th style={{ width: '16%' }}>Data</th>
                    <th style={{ width: '10%' }}></th>
                  </tr>
                </thead>
                <tbody>
                  {data.orders.map((order) => (
                    <tr
                      key={order.id}
                      className={styles.clickableRow}
                      onClick={() => navigate(`/orders/${order.id}`)}
                    >
                      <td>
                        <span className={styles.orderId}>{truncateUuid(order.id)}</span>
                      </td>
                      <td>
                        <div className={styles.customerEmail}>
                          {order.customer?.email || order.guestInfo?.email || '—'}
                        </div>
                      </td>
                      <td>
                        <span className={styles.itemsCount}>
                          {order.items.length} item(ns)
                        </span>
                      </td>
                      <td>
                        <span className={styles.totalAmount}>
                          {formatCurrency(order.totalAmount)}
                        </span>
                      </td>
                      <td>
                        <span className={styles.statusBadge(order.status)}>
                          {getStatusText(order.status)}
                        </span>
                      </td>
                      <td className={styles.dateCell}>
                        {formatDate(order.createdAt)}
                      </td>
                      <td>
                        <button
                          className={styles.viewButton}
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/orders/${order.id}`);
                          }}
                        >
                          <FaEye />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className={styles.mobileCards}>
            {data.orders.map((order) => (
              <div
                key={order.id}
                className={styles.mobileCard}
                onClick={() => navigate(`/orders/${order.id}`)}
              >
                <div className={styles.mobileCardRow}>
                  <span className={styles.orderId}>{truncateUuid(order.id)}</span>
                  <span className={styles.statusBadge(order.status)} style={{ marginLeft: 'auto' }}>
                    {getStatusText(order.status)}
                  </span>
                </div>
                <div className={styles.mobileCardRow}>
                  <FaSearch />
                  <span>{order.customer?.email || order.guestInfo?.email || '—'}</span>
                </div>
                <div className={styles.mobileCardRow}>
                  <span className={styles.totalAmount}>{formatCurrency(order.totalAmount)}</span>
                  <span className={styles.itemsCount} style={{ marginLeft: 'auto' }}>
                    {order.items.length} item(ns)
                  </span>
                </div>
                <div className={styles.dateCell}>
                  {formatDate(order.createdAt)}
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {data.total > LIMIT && (
            <div className={styles.pagination}>
              <span className={styles.paginationInfo}>
                Mostrando {(page - 1) * LIMIT + 1}–{Math.min(page * LIMIT, data.total)} de {data.total}
              </span>
              <div className={styles.paginationControls}>
                <button
                  className={styles.paginationButton}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                >
                  <FaChevronLeft />
                </button>
                <span className={styles.pageInfo}>
                  {page} / {Math.ceil(data.total / LIMIT)}
                </span>
                <button
                  className={styles.paginationButton}
                  onClick={() => setPage((p) => p + 1)}
                  disabled={page * LIMIT >= data.total}
                >
                  <FaChevronRight />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}
