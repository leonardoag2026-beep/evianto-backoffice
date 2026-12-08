import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { css } from '@emotion/css';
import {
  FaSearch,
  FaTimes,
  FaUser,
  FaEnvelope,
  FaPhone,
  FaChevronLeft,
  FaChevronRight,
  FaCheckCircle,
  FaRegCircle,
} from 'react-icons/fa';
import { useWaitlist } from '../hooks/events-manager.hooks';

const styles = {
  container: css`
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    overflow: hidden;
  `,

  header: css`
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 1.5rem;
    background: var(--neutral-50);
    border-bottom: 1px solid var(--neutral-200);

    @media (max-width: 768px) {
      flex-direction: column;
      align-items: stretch;
      gap: 0.75rem;
    }
  `,

  headerLeft: css`
    display: flex;
    align-items: center;
    gap: 0.75rem;
  `,

  title: css`
    font-size: 1.1rem;
    font-weight: 600;
    color: var(--neutral-800);
    margin: 0;
  `,

  totalBadge: css`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--primary-100);
    color: var(--primary-600);
    font-size: 0.8rem;
    font-weight: 600;
    padding: 0.2rem 0.6rem;
    border-radius: 999px;
    min-width: 1.5rem;
  `,

  searchContainer: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 0.75rem;
    background: white;
    border: 1px solid var(--neutral-200);
    border-radius: 0.5rem;
    min-width: 200px;

    &:focus-within {
      border-color: var(--primary-400);
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }

    svg {
      color: var(--neutral-400);
      flex-shrink: 0;
    }

    @media (max-width: 768px) {
      min-width: unset;
      flex: 1;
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

  tableContainer: css`
    overflow-x: auto;
  `,

  table: css`
    width: 100%;
    border-collapse: collapse;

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

  guestRow: css`
    td {
      color: var(--neutral-400);
    }
  `,

  customerLink: css`
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    color: var(--primary-500);
    font-weight: 500;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }

    svg {
      font-size: 0.75rem;
    }
  `,

  guestLabel: css`
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    color: var(--neutral-400);
    font-size: 0.8rem;
  `,

  emailCell: css`
    max-width: 220px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;

    @media (max-width: 600px) {
      max-width: 120px;
    }
  `,

  nameCell: css`
    max-width: 150px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  `,

  dateCell: css`
    white-space: nowrap;
    font-size: 0.8rem;
    color: var(--neutral-500);
  `,

  notifiedCell: css`
    display: flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.8rem;
  `,

  emptyState: css`
    text-align: center;
    padding: 3rem;
    color: var(--neutral-400);
    font-size: 0.95rem;

    svg {
      font-size: 2rem;
      margin-bottom: 0.75rem;
      opacity: 0.5;
    }
  `,

  loading: css`
    text-align: center;
    padding: 2rem;
    color: var(--neutral-500);
  `,

  error: css`
    text-align: center;
    padding: 2rem;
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
    font-size: 0.8rem;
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
    padding: 0.35rem 0.7rem;
    border: 1px solid var(--neutral-200);
    background: white;
    border-radius: 0.35rem;
    cursor: pointer;
    font-size: 0.8rem;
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
    font-size: 0.8rem;
    color: var(--neutral-600);
    padding: 0 0.5rem;
  `,

  mobileCards: css`
    display: none;

    @media (max-width: 640px) {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      padding: 0.75rem;
    }
  `,

  mobileCard: css`
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    padding: 0.75rem;
    background: white;
    border: 1px solid var(--neutral-200);
    border-radius: 0.5rem;
    cursor: pointer;
    transition: border-color 0.15s ease;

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

  desktopTable: css`
    display: table;

    @media (max-width: 640px) {
      display: none;
    }
  `,
};

interface EventWaitlistPanelProps {
  eventId: string;
}

const LIMIT = 20;

export const EventWaitlistPanel = ({ eventId }: EventWaitlistPanelProps) => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setSearch(value);
      setPage(1);

      clearTimeout((handleSearchChange as any)._timer);
      (handleSearchChange as any)._timer = setTimeout(() => {
        setDebouncedSearch(value);
      }, 400);
    },
    []
  );

  const clearSearch = useCallback(() => {
    setSearch('');
    setDebouncedSearch('');
    setPage(1);
  }, []);

  const { data, isLoading, error } = useWaitlist(eventId, {
    page,
    limit: LIMIT,
    search: debouncedSearch || undefined,
  });

  const handleRowClick = (entry: any) => {
    if (entry.customerId) {
      navigate(`/users/${entry.customer.uuid}`);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderEntry = (entry: any) => (
    <div
      key={entry.id}
      className={styles.mobileCard}
      onClick={() => handleRowClick(entry)}
    >
      <div className={styles.mobileCardRow}>
        <FaEnvelope />
        <span style={{ fontWeight: 500 }}>{entry.email}</span>
      </div>
      {entry.name && (
        <div className={styles.mobileCardRow}>
          <FaUser />
          <span>{entry.name}</span>
        </div>
      )}
      {entry.phone && (
        <div className={styles.mobileCardRow}>
          <FaPhone />
          <span>{entry.phone}</span>
        </div>
      )}
      <div className={styles.mobileCardRow}>
        {entry.customerId ? (
          <span style={{ color: 'var(--primary-500)', fontWeight: 500 }}>
            Cliente vinculado
          </span>
        ) : (
          <span style={{ color: 'var(--neutral-400)' }}>Convidado</span>
        )}
        <span style={{ marginLeft: 'auto', fontSize: '0.75rem', color: 'var(--neutral-400)' }}>
          {formatDate(entry.createdAt)}
        </span>
      </div>
    </div>
  );

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h3 className={styles.title}>Lista de Espera</h3>
          {data && (
            <span className={styles.totalBadge}>
              {data.pagination.total}
            </span>
          )}
        </div>
        <div className={styles.searchContainer}>
          <FaSearch />
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Buscar por email ou nome..."
            value={search}
            onChange={handleSearchChange}
          />
          {search && (
            <button className={styles.clearButton} onClick={clearSearch}>
              <FaTimes />
            </button>
          )}
        </div>
      </div>

      {isLoading && (
        <div className={styles.loading}>Carregando lista de espera...</div>
      )}

      {error && (
        <div className={styles.error}>
          Erro ao carregar lista de espera. Tente novamente.
        </div>
      )}

      {data && data.entries.length === 0 && (
        <div className={styles.emptyState}>
          <FaUser />
          <p>
            {debouncedSearch
              ? 'Nenhum resultado encontrado para esta busca.'
              : 'Nenhuma pessoa na lista de espera deste evento.'}
          </p>
        </div>
      )}

      {data && data.entries.length > 0 && (
        <>
          {/* Desktop table */}
          <div className={styles.desktopTable}>
            <div className={styles.tableContainer}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Email</th>
                    <th>Nome</th>
                    <th>Telefone</th>
                    <th>Tipo</th>
                    <th>Data</th>
                  </tr>
                </thead>
                <tbody>
                  {data.entries.map((entry) => (
                    <tr
                      key={entry.id}
                      className={entry.customerId ? styles.clickableRow : styles.guestRow}
                      onClick={() => handleRowClick(entry)}
                      style={{ cursor: entry.customerId ? 'pointer' : 'default' }}
                    >
                      <td>
                        <div className={styles.emailCell}>
                          {entry.customerId ? (
                            <span className={styles.customerLink}>
                              <FaUser />
                              {entry.email}
                            </span>
                          ) : (
                            <span>{entry.email}</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className={styles.nameCell}>
                          {entry.name || '—'}
                        </div>
                      </td>
                      <td>{entry.phone || '—'}</td>
                      <td>
                        {entry.customerId ? (
                          <span className={styles.customerLink}>
                            <FaUser />
                            Cliente
                          </span>
                        ) : (
                          <span className={styles.guestLabel}>
                            <FaRegCircle />
                            Convidado
                          </span>
                        )}
                      </td>
                      <td className={styles.dateCell}>
                        {formatDate(entry.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className={styles.mobileCards}>
            {data.entries.map(renderEntry)}
          </div>
        </>
      )}

      {data && data.pagination.totalPages > 1 && (
        <div className={styles.pagination}>
          <span className={styles.paginationInfo}>
            Mostrando {(page - 1) * LIMIT + 1}–{Math.min(page * LIMIT, data.pagination.total)} de{' '}
            {data.pagination.total}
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
              {page} / {data.pagination.totalPages}
            </span>
            <button
              className={styles.paginationButton}
              onClick={() => setPage((p) => Math.min(data.pagination.totalPages, p + 1))}
              disabled={page >= data.pagination.totalPages}
            >
              <FaChevronRight />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventWaitlistPanel;
