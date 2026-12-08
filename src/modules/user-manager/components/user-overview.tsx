import { useState, useEffect } from 'react';
import type { FunctionComponent } from 'react';
import { useNavigate } from 'react-router-dom';
import { css, cx } from '@emotion/css';

/* Icons */
import {
  FaSearch,
  FaTimes,
  FaEye,
  FaTrash,
  FaArchive,
  FaBoxOpen,
  FaChevronLeft,
  FaChevronRight,
  FaPlus,
  FaExclamationTriangle,
  FaCheckCircle,
  FaTimesCircle,
} from 'react-icons/fa';

/* Components */
import { Modal } from '../../../shared/components/modal';

/* Services */
import { customersAuthService } from '../../../api/services/customers-auth.service';
import type { CustomerAuthUser, PaginatedCustomerAuthUsersResponse } from '../../../api/services/customers-auth.service';

interface UserOverviewProps {
  onView?: (userId: string) => void;
  onDelete?: (userId: string) => void;
}

interface Filters {
  email: string;
  page: number;
}

const styles = {
  header: css`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.5rem;
    flex-wrap: wrap;
    gap: 1rem;

    @media (max-width: 768px) {
      flex-direction: column;
      align-items: stretch;
    }
  `,

  title: css`
    font-size: 1.5rem;
    font-weight: 600;
    color: var(--neutral-800);
    margin: 0;

    @media (max-width: 400px) {
      font-size: 1.1rem;
    }
  `,

  createButton: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.25rem;
    border-radius: 8px;
    font-weight: 500;
    font-size: 0.9rem;
    cursor: pointer;
    background: var(--primary-500);
    color: white;
    border: none;
    transition: all 0.2s ease;

    &:hover {
      background: var(--primary-600);
    }

    @media (max-width: 768px) {
      width: 100%;
      justify-content: center;
    }
  `,

  filterContainer: css`
    display: flex;
    flex-direction: column;
    gap: 1rem;
    margin-bottom: 1.5rem;
  `,

  basicFilters: css`
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: center;

    @media (max-width: 768px) {
      flex-direction: column;
      align-items: stretch;

      > div { min-width: unset; }
    }
  `,

  searchContainer: css`
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem 1rem;
    background-color: white;
    border: 1px solid var(--neutral-200);
    border-radius: 0.5rem;
    flex: 1;
    min-width: 250px;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;

    &:focus-within {
      border-color: var(--primary-400);
      box-shadow: 0 0 0 3px rgba(var(--primary-rgb-400), 0.1);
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
    font-size: 0.875rem;
    color: var(--neutral-700);
    background: transparent;

    &::placeholder {
      color: var(--neutral-400);
    }
  `,

  clearButton: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1rem;
    background-color: transparent;
    border: 1px solid var(--neutral-300);
    border-radius: 0.5rem;
    font-size: 0.875rem;
    color: var(--neutral-600);
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      background-color: #fee2e2;
      border-color: #dc2626;
      color: #dc2626;
    }
  `,

  desktopView: css`
    display: block;
    min-width: 0;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;

    @media (max-width: 768px) {
      display: none;
    }
  `,

  mobileView: css`
    display: none;

    @media (max-width: 768px) {
      display: flex;
      flex-direction: column;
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
    table-layout: auto;

    th {
      padding: 1rem;
      text-align: left;
      font-weight: 600;
      font-size: 0.875rem;
      color: var(--neutral-600);
      background-color: var(--neutral-50);
      border-bottom: 2px solid var(--neutral-200);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      white-space: nowrap;
    }

    @media (max-width: 768px) {
      th { padding: 0.6rem 0.5rem; font-size: 0.75rem; letter-spacing: 0; }
      td { padding: 0.6rem 0.5rem; font-size: 0.8rem; }
    }
  `,

  userRow: css`
    transition: background-color 0.2s ease;

    &:hover {
      background-color: var(--primary-50);
    }

    td {
      padding: 1rem;
      border-bottom: 1px solid var(--neutral-100);
      vertical-align: middle;
    }
  `,

  archivedRow: css`
    opacity: 0.6;
    background-color: var(--neutral-50);
  `,

  userEmail: css`
    font-weight: 500;
    color: var(--neutral-700);
    max-width: 200px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;

    @media (max-width: 768px) {
      max-width: 140px;
    }

    @media (max-width: 400px) {
      max-width: 100px;
    }
  `,

  userCreated: css`
    color: var(--neutral-500);
    font-size: 0.875rem;
  `,

  userActions: css`
    display: flex;
    gap: 0.5rem;
    flex-shrink: 0;
  `,

  actionButton: css`
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2rem;
    height: 2rem;
    border: none;
    border-radius: 0.375rem;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      transform: scale(1.1);
    }
  `,

  viewButton: css`
    background-color: var(--primary-100);
    color: var(--primary-600);

    &:hover {
      background-color: var(--primary-200);
    }
  `,

  deleteButton: css`
    background-color: #fee2e2;
    color: #dc2626;

    &:hover {
      background-color: #fecaca;
    }
  `,

  archiveButton: css`
    background-color: #fef3c7;
    color: #d97706;

    &:hover {
      background-color: #fde68a;
    }
  `,

  unarchiveButton: css`
    background-color: #d1fae5;
    color: #059669;

    &:hover {
      background-color: #a7f3d0;
    }
  `,

  verifiedIcon: css`
    color: #16a34a;
    margin-right: 0.25rem;
  `,

  unverifiedIcon: css`
    color: var(--neutral-400);
    margin-right: 0.25rem;
  `,

  archivedBadge: css`
    display: inline-block;
    background: var(--neutral-200);
    color: var(--neutral-600);
    padding: 0.125rem 0.5rem;
    border-radius: 4px;
    font-size: 0.75rem;
    font-weight: 500;
    margin-left: 0.5rem;
  `,

  emptyState: css`
    text-align: center;
    padding: 3rem;
    color: var(--neutral-500);
    background-color: white;
  `,

  loading: css`
    text-align: center;
    padding: 3rem;
    color: var(--neutral-500);
    background-color: white;
  `,

  error: css`
    text-align: center;
    padding: 3rem;
    color: #dc2626;
    background-color: white;
  `,

  pagination: css`
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem;
    background-color: var(--neutral-50);
    border-top: 1px solid var(--neutral-200);
    gap: 0.5rem;
    flex-wrap: wrap;

    @media (max-width: 480px) {
      flex-direction: column;
      align-items: center;
      text-align: center;
    }
  `,

  paginationInfo: css`
    font-size: 0.875rem;
    color: var(--neutral-600);

    @media (max-width: 480px) {
      display: none;
    }
  `,

  paginationControls: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
  `,

  paginationButton: css`
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.25rem;
    padding: 0.5rem 1rem;
    border: 1px solid var(--neutral-200);
    background-color: white;
    border-radius: 0.375rem;
    cursor: pointer;
    font-size: 0.875rem;
    color: var(--neutral-700);
    transition: all 0.2s ease;

    &:hover:not(:disabled) {
      background-color: var(--primary-50);
      border-color: var(--primary-400);
      color: var(--primary-600);
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `,

  pageInfo: css`
    padding: 0.5rem 1rem;
    font-size: 0.875rem;
    color: var(--neutral-700);
  `,

  deleteModalContent: css`
    padding: 1.5rem;
  `,

  deleteModalTitle: css`
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--neutral-800);
    margin: 0 0 0.75rem 0;
  `,

  deleteModalMessage: css`
    color: var(--neutral-600);
    font-size: 0.95rem;
    line-height: 1.5;
    margin: 0 0 1.5rem 0;
  `,

  deleteModalActions: css`
    display: flex;
    justify-content: flex-end;
    gap: 0.75rem;
  `,

  deleteModalCancel: css`
    padding: 0.75rem 1.25rem;
    border-radius: 8px;
    font-weight: 500;
    font-size: 0.875rem;
    cursor: pointer;
    background: white;
    color: var(--neutral-600);
    border: 1px solid var(--neutral-200);
    transition: all 0.2s ease;

    &:hover {
      background: var(--neutral-50);
    }
  `,

  deleteModalConfirm: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.25rem;
    border-radius: 8px;
    font-weight: 500;
    font-size: 0.875rem;
    cursor: pointer;
    background: #ef4444;
    color: white;
    border: none;
    transition: all 0.2s ease;

    &:hover {
      background: #dc2626;
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `,

  errorModalContent: css`
    padding: 1.5rem;
    text-align: center;
  `,

  errorModalIcon: css`
    display: flex;
    justify-content: center;
    align-items: center;
    width: 64px;
    height: 64px;
    margin: 0 auto 1rem;
    border-radius: 50%;
    background: linear-gradient(135deg, #f87171 0%, #dc2626 100%);
    color: white;
  `,

  errorModalTitle: css`
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--neutral-800);
    margin: 0 0 0.5rem 0;
  `,

  errorModalText: css`
    color: var(--neutral-600);
    font-size: 0.95rem;
    margin: 0 0 1.5rem 0;
    line-height: 1.5;
  `,

  errorModalButton: css`
    padding: 0.75rem 2rem;
    border-radius: 8px;
    font-weight: 500;
    font-size: 0.875rem;
    cursor: pointer;
    background: #ef4444;
    color: white;
    border: none;
    transition: all 0.2s ease;

    &:hover {
      background: #dc2626;
    }
  `,

  loginCount: css`
    color: var(--neutral-500);
    font-size: 0.8rem;
  `,

  hideTablet: css`
    @media (max-width: 1100px) {
      display: none;
    }
  `,

  hideMobile: css`
    @media (max-width: 768px) {
      display: none;
    }
  `,

  hideMobileInline: css`
    @media (max-width: 768px) {
      display: none;
    }
  `,

  /* Mobile Card Layout */
  mobileCards: css`
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  `,

  mobileCard: css`
    background: white;
    border-radius: 12px;
    padding: 1rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  `,

  mobileCardHeader: css`
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 0.5rem;
  `,

  mobileCardEmail: css`
    font-weight: 600;
    font-size: 0.95rem;
    color: var(--neutral-800);
    word-break: break-word;
  `,

  mobileCardMeta: css`
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
  `,

  mobileCardDates: css`
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    font-size: 0.75rem;
    color: var(--neutral-500);
  `,

  mobileCardActions: css`
    display: flex;
    gap: 0.5rem;
    padding-top: 0.5rem;
    border-top: 1px solid var(--neutral-100);

    > button {
      flex: 1;
      justify-content: center;
      height: 36px;
    }
  `,
};

export const UserOverview: FunctionComponent<UserOverviewProps> = ({
  onView,
  onDelete,
}) => {
  const navigate = useNavigate();
  const [users, setUsers] = useState<CustomerAuthUser[]>([]);
  const [pagination, setPagination] = useState<PaginatedCustomerAuthUsersResponse['total'] extends number ? { page: number; limit: number; total: number; totalPages: number } : null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>({
    email: '',
    page: 1,
  });
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<CustomerAuthUser | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [errorModalMessage, setErrorModalMessage] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);

      const params: Record<string, string | number> = {
        page: filters.page,
        limit: 20,
      };
      if (filters.email) params.email = filters.email;

      const response = await customersAuthService.list(params);
      setUsers(response.users);
      setPagination({ page: response.page, limit: response.limit, total: response.total, totalPages: response.totalPages });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar usuários');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchUsers();
    }, 300);

    return () => clearTimeout(debounce);
  }, [filters]);

  const handleFilterChange = (field: keyof Omit<Filters, 'page'>, value: string) => {
    setFilters((prev) => ({ ...prev, [field]: value, page: 1 }));
  };

  const handlePageChange = (page: number) => {
    setFilters((prev) => ({ ...prev, page }));
  };

  const clearFilters = () => {
    setFilters({ email: '', page: 1 });
  };

  const handleView = (userId: string) => {
    if (onView) {
      onView(userId);
    } else {
      navigate(`/users/${userId}`);
    }
  };

  const handleDeleteClick = (user: CustomerAuthUser) => {
    setUserToDelete(user);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!userToDelete) return;

    try {
      setDeleting(true);
      await customersAuthService.remove(userToDelete.uuid);

      if (onDelete) {
        onDelete(userToDelete.uuid);
      }

      fetchUsers();
      setDeleteModalOpen(false);
      setUserToDelete(null);
    } catch (err) {
      setDeleteModalOpen(false);
      setErrorModalMessage(err instanceof Error ? err.message : 'Erro ao excluir usuário');
      setErrorModalOpen(true);
    } finally {
      setDeleting(false);
    }
  };

  const handleArchive = async (user: CustomerAuthUser) => {
    try {
      setActionLoading(user.uuid);
      await customersAuthService.archive(user.uuid);
      fetchUsers();
    } catch (err) {
      setErrorModalMessage(err instanceof Error ? err.message : 'Erro ao arquivar usuário');
      setErrorModalOpen(true);
    } finally {
      setActionLoading(null);
    }
  };

  const handleUnarchive = async (user: CustomerAuthUser) => {
    try {
      setActionLoading(user.uuid);
      await customersAuthService.unarchive(user.uuid);
      fetchUsers();
    } catch (err) {
      setErrorModalMessage(err instanceof Error ? err.message : 'Erro ao desarquivar usuário');
      setErrorModalOpen(true);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteModalOpen(false);
    setUserToDelete(null);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const hasActiveFilters = filters.email.length > 0;

  return (
    <div style={{ minWidth: 0 }}>
      <div className={styles.header}>
        <h1 className={styles.title}>Clientes</h1>
        <button
          onClick={() => navigate('/users/create')}
          className={styles.createButton}
        >
          <FaPlus size={14} />
          Novo Cliente
        </button>
      </div>

      <div className={styles.filterContainer}>
        <div className={styles.basicFilters}>
          <div className={styles.searchContainer}>
            <FaSearch size={16} />
            <input
              type="text"
              placeholder="Email..."
              value={filters.email}
              onChange={(e) => handleFilterChange('email', e.target.value)}
              className={styles.searchInput}
            />
          </div>

          {hasActiveFilters && (
            <button onClick={clearFilters} className={styles.clearButton}>
              <FaTimes size={14} />
              Limpar Filtros
            </button>
          )}
        </div>
      </div>

      <div className={styles.tableContainer}>
        {loading && (
          <div className={styles.loading}>Carregando clientes...</div>
        )}

        {error && (
          <div className={styles.error}>{error}</div>
        )}

        {!loading && !error && users.length === 0 && (
          <div className={styles.emptyState}>Nenhum cliente encontrado</div>
        )}

        {!loading && !error && users.length > 0 && (
          <>
            {/* Desktop Table */}
            <div className={styles.desktopView}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Email</th>
                    <th>Verificado</th>
                    <th className={styles.hideTablet}>Logins</th>
                    <th className={styles.hideTablet}>Criado em</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.uuid} className={`${styles.userRow} ${user.deletedAt ? styles.archivedRow : ''}`}>
                      <td className={styles.userEmail}>
                        {user.email}
                        {user.deletedAt && <span className={styles.archivedBadge}>Arquivado</span>}
                      </td>
                      <td>
                        {user.isVerified ? (
                          <FaCheckCircle className={styles.verifiedIcon} size={16} title="Verificado" />
                        ) : (
                          <FaTimesCircle className={styles.unverifiedIcon} size={16} title="Não verificado" />
                        )}
                      </td>
                      <td className={cx(styles.loginCount, styles.hideTablet)}>{user.loginCount}</td>
                      <td className={cx(styles.userCreated, styles.hideTablet)}>
                        {formatDate(user.createdAt)}
                      </td>
                      <td>
                        <div className={styles.userActions}>
                          <button
                            onClick={() => handleView(user.uuid)}
                            className={`${styles.actionButton} ${styles.viewButton}`}
                            title="Ver detalhes"
                          >
                            <FaEye size={16} />
                          </button>
                          {user.deletedAt ? (
                            <button
                              onClick={() => handleUnarchive(user)}
                              className={`${styles.actionButton} ${styles.unarchiveButton}`}
                              title="Desarquivar"
                              disabled={actionLoading === user.uuid}
                            >
                              <FaBoxOpen size={14} />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleArchive(user)}
                              className={`${styles.actionButton} ${styles.archiveButton}`}
                              title="Arquivar"
                              disabled={actionLoading === user.uuid}
                            >
                              <FaArchive size={14} />
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteClick(user)}
                            className={`${styles.actionButton} ${styles.deleteButton}`}
                            title="Excluir permanentemente"
                          >
                            <FaTrash size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className={styles.mobileView}>
              <div className={styles.mobileCards}>
                {users.map((user) => (
                  <div
                    key={user.uuid}
                    className={styles.mobileCard}
                  >
                    <div className={styles.mobileCardHeader}>
                      <span className={styles.mobileCardEmail}>
                        {user.email}
                        {user.deletedAt && <span className={styles.archivedBadge}>Arquivado</span>}
                      </span>
                      <div className={styles.mobileCardMeta}>
                        {user.isVerified ? (
                          <FaCheckCircle className={styles.verifiedIcon} size={16} title="Verificado" />
                        ) : (
                          <FaTimesCircle className={styles.unverifiedIcon} size={16} title="Não verificado" />
                        )}
                      </div>
                    </div>
                    <div className={styles.mobileCardDates}>
                      <span>Logins: {user.loginCount}</span>
                      <span>Criado em: {formatDate(user.createdAt)}</span>
                    </div>
                    <div className={styles.mobileCardActions}>
                      <button
                        onClick={() => handleView(user.uuid)}
                        className={`${styles.actionButton} ${styles.viewButton}`}
                        title="Ver detalhes"
                      >
                        <FaEye size={14} />
                        Ver
                      </button>
                      {user.deletedAt ? (
                        <button
                          onClick={() => handleUnarchive(user)}
                          className={`${styles.actionButton} ${styles.unarchiveButton}`}
                          title="Desarquivar"
                          disabled={actionLoading === user.uuid}
                        >
                          <FaBoxOpen size={14} />
                          Desarquivar
                        </button>
                      ) : (
                        <button
                          onClick={() => handleArchive(user)}
                          className={`${styles.actionButton} ${styles.archiveButton}`}
                          title="Arquivar"
                          disabled={actionLoading === user.uuid}
                        >
                          <FaArchive size={14} />
                          Arquivar
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteClick(user)}
                        className={`${styles.actionButton} ${styles.deleteButton}`}
                        title="Excluir permanentemente"
                      >
                        <FaTrash size={14} />
                        Excluir
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {pagination && pagination.totalPages > 1 && (
              <div className={styles.pagination}>
                <div className={styles.paginationInfo}>
                  Mostrando {users.length} de {pagination.total} resultados
                </div>
                <div className={styles.paginationControls}>
                  <button
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page === 1}
                    className={styles.paginationButton}
                  >
                    <FaChevronLeft size={12} />
                    <span className={styles.hideMobileInline}>Anterior</span>
                  </button>
                  <span className={styles.pageInfo}>
                    Página {pagination.page} de {pagination.totalPages}
                  </span>
                  <button
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page === pagination.totalPages}
                    className={styles.paginationButton}
                  >
                    <span className={styles.hideMobileInline}>Próxima</span>
                    <FaChevronRight size={12} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <Modal
        isOpen={deleteModalOpen}
        onClose={handleDeleteCancel}
        size="sm"
      >
        <div className={styles.deleteModalContent}>
          <h3 className={styles.deleteModalTitle}>Confirmar Exclusão</h3>
          <p className={styles.deleteModalMessage}>
            Tem certeza que deseja excluir permanentemente o usuário{' '}
            <strong>{userToDelete?.email}</strong>?
            <br />
            <span style={{ color: '#ef4444', fontSize: '0.85rem' }}>
              Esta ação não pode ser desfeita. Considere arquivar o usuário.
            </span>
          </p>
          <div className={styles.deleteModalActions}>
            <button
              onClick={handleDeleteCancel}
              className={styles.deleteModalCancel}
              disabled={deleting}
            >
              Cancelar
            </button>
            <button
              onClick={handleDeleteConfirm}
              className={styles.deleteModalConfirm}
              disabled={deleting}
            >
              <FaTrash size={14} />
              {deleting ? 'Excluindo...' : 'Excluir Permanentemente'}
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={errorModalOpen}
        onClose={() => setErrorModalOpen(false)}
        size="sm"
      >
        <div className={styles.errorModalContent}>
          <div className={styles.errorModalIcon}>
            <FaExclamationTriangle size={28} />
          </div>
          <h3 className={styles.errorModalTitle}>Erro</h3>
          <p className={styles.errorModalText}>{errorModalMessage}</p>
          <button
            className={styles.errorModalButton}
            onClick={() => setErrorModalOpen(false)}
          >
            Fechar
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default UserOverview;
