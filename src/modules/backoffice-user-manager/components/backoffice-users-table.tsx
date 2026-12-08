import { useState } from 'react';
import type { FunctionComponent } from 'react';
import { css, cx } from '@emotion/css';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

/* Icons */
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaChevronLeft,
  FaChevronRight,
  FaSearch,
  FaUserShield,
  FaUser,
  FaCheck,
  FaTimes,
} from 'react-icons/fa';

/* Components */
import { Modal } from '../../../shared/components/modal';

/* Hooks */
import { useBackofficeUsers, useDeleteBackofficeUser, useEmailAccounts } from '../hooks/backoffice-user-manager.hooks';

/* Types */
import type { UserRole } from '../../../api/services/backoffice-users.service';

const styles = {
  container: css`
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    min-width: 0;
  `,

  header: css`
    display: flex;
    justify-content: space-between;
    align-items: center;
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
  `,

  createButton: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.25rem;
    background: var(--primary-500);
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 0.875rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      background: var(--primary-600);
    }

    @media (max-width: 768px) {
      width: 100%;
      justify-content: center;
    }
  `,

  filters: css`
    display: flex;
    gap: 1rem;
    flex-wrap: wrap;
    align-items: center;

    @media (max-width: 768px) {
      flex-direction: column;
      align-items: stretch;
    }
  `,

  searchContainer: css`
    position: relative;
    flex: 1;
    min-width: 200px;
    max-width: 300px;

    @media (max-width: 768px) {
      max-width: unset;
      min-width: unset;
      width: 100%;
    }
  `,

  searchIcon: css`
    position: absolute;
    left: 0.75rem;
    top: 50%;
    transform: translateY(-50%);
    color: var(--neutral-400);
  `,

  searchInput: css`
    width: 100%;
    padding: 0.625rem 0.75rem 0.625rem 2.25rem;
    border: 1px solid var(--neutral-300);
    border-radius: 8px;
    font-size: 0.875rem;
    transition: all 0.2s ease;

    &:focus {
      outline: none;
      border-color: var(--primary-400);
      box-shadow: 0 0 0 3px var(--primary-100);
    }

    &::placeholder {
      color: var(--neutral-400);
    }
  `,

  filterSelect: css`
    padding: 0.625rem 0.75rem;
    border: 1px solid var(--neutral-300);
    border-radius: 8px;
    font-size: 0.875rem;
    background: white;
    cursor: pointer;
    min-width: 150px;

    &:focus {
      outline: none;
      border-color: var(--primary-400);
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
    min-width: 0;

    @media (max-width: 768px) {
      display: flex;
      flex-direction: column;
    }
  `,

  tableContainer: css`
    background: white;
    border-radius: 12px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    overflow: hidden;
  `,

  hideTablet: css`
    @media (max-width: 1100px) {
      display: none;
    }
  `,

  hideLinkedEmail: css`
    @media (max-width: 950px) {
      display: none;
    }
  `,

  table: css`
    width: 100%;
    table-layout: fixed;
    border-collapse: collapse;
    box-sizing: border-box;

    th, td {
      padding: 1rem;
      text-align: left;
      box-sizing: border-box;
    }

    th {
      background: var(--neutral-50);
      font-weight: 600;
      color: var(--neutral-700);
      font-size: 0.875rem;
      border-bottom: 1px solid var(--neutral-200);
      white-space: nowrap;
    }

    td {
      font-size: 0.875rem;
      color: var(--neutral-700);
      border-bottom: 1px solid var(--neutral-100);
    }

    tbody tr:hover {
      background: var(--neutral-50);
    }

    tbody tr:last-child td {
      border-bottom: none;
    }
  `,

  colEmail: css`
    width: 22%;

    @media (max-width: 1100px) {
      width: 32%;
    }

    @media (max-width: 950px) {
      width: 38%;
    }
  `,

  colLinkedEmail: css`
    width: 20%;

    @media (max-width: 1100px) {
      width: 25%;
    }
  `,

  colRole: css`
    width: 12%;

    @media (max-width: 1100px) {
      width: 15%;
    }

    @media (max-width: 950px) {
      width: 22%;
    }
  `,

  colStatus: css`
    width: 12%;

    @media (max-width: 1100px) {
      width: 16%;
    }

    @media (max-width: 950px) {
      width: 23%;
    }
  `,

  colDate: css`
    width: 12%;
  `,

  colActions: css`
    width: 10%;
    min-width: 104px;

    @media (max-width: 1100px) {
      width: 12%;
    }

    @media (max-width: 950px) {
      width: 17%;
    }
  `,

  /* Mobile Card Layout */
  mobileCards: css`
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    width: 100%;
    min-width: 0;
  `,

  mobileCard: css`
    background: white;
    border-radius: 12px;
    padding: 1rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    box-sizing: border-box;
    overflow: hidden;
  `,

  mobileCardHeader: css`
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
    align-items: flex-start;
    min-width: 0;
  `,

  mobileCardEmail: css`
    font-weight: 600;
    font-size: 0.95rem;
    color: var(--neutral-800);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-overflow: ellipsis;
    word-break: break-word;
    min-width: 0;
  `,

  mobileLinkedEmail: css`
    font-size: 0.875rem;
    color: var(--neutral-600);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-overflow: ellipsis;
    word-break: break-word;
    min-width: 0;
  `,

  mobileCardMeta: css`
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
    min-width: 0;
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

  email: css`
    font-weight: 500;
    color: var(--neutral-800);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  `,

  linkedEmailCell: css`
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  `,

  linkedEmail: css`
    font-size: 0.875rem;
    color: var(--neutral-600);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    display: block;
    min-width: 0;
  `,

  linkedEmailEmpty: css`
    font-size: 0.875rem;
    color: var(--neutral-400);
  `,

  roleBadge: css`
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.25rem 0.75rem;
    border-radius: 9999px;
    font-size: 0.75rem;
    font-weight: 500;
  `,

  roleAdmin: css`
    background: var(--primary-100);
    color: var(--primary-700);
  `,

  roleWorker: css`
    background: var(--neutral-100);
    color: var(--neutral-700);
  `,

  statusBadge: css`
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.25rem 0.75rem;
    border-radius: 9999px;
    font-size: 0.75rem;
    font-weight: 500;
  `,

  statusActive: css`
    background: #dcfce7;
    color: #166534;
  `,

  statusInactive: css`
    background: #fee2e2;
    color: #991b1b;
  `,

  actions: css`
    display: flex;
    gap: 0.5rem;
  `,

  actionButton: css`
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.2s ease;
  `,

  editButton: css`
    background: var(--primary-100);
    color: var(--primary-600);

    &:hover {
      background: var(--primary-200);
    }
  `,

  deleteButton: css`
    background: #fee2e2;
    color: #dc2626;

    &:hover {
      background: #fecaca;
    }
  `,

  pagination: css`
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem;
    border-top: 1px solid var(--neutral-200);
    background: var(--neutral-50);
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

  paginationButtons: css`
    display: flex;
    gap: 0.5rem;
  `,

  paginationButton: css`
    display: flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border: 1px solid var(--neutral-300);
    border-radius: 8px;
    background: white;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover:not(:disabled) {
      background: var(--neutral-100);
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `,

  loading: css`
    display: flex;
    justify-content: center;
    padding: 3rem;
    color: var(--neutral-500);
  `,

  error: css`
    display: flex;
    justify-content: center;
    padding: 3rem;
    color: #dc2626;
  `,

  emptyState: css`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 3rem;
    color: var(--neutral-500);
    gap: 0.5rem;
  `,

  /* Modal Styles */
  modalContent: css`
    padding: 1.5rem;
    max-width: 400px;
  `,

  modalTitle: css`
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--neutral-800);
    margin: 0 0 0.5rem 0;
  `,

  modalDescription: css`
    font-size: 0.875rem;
    color: var(--neutral-600);
    margin-bottom: 1.5rem;
  `,

  modalButtons: css`
    display: flex;
    gap: 0.75rem;
    justify-content: flex-end;

    @media (max-width: 480px) {
      flex-direction: column;
      align-items: stretch;

      > button {
        justify-content: center;
      }
    }
  `,

  modalButton: css`
    padding: 0.625rem 1.25rem;
    border-radius: 8px;
    font-size: 0.875rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
  `,

  cancelButton: css`
    background: var(--neutral-100);
    border: 1px solid var(--neutral-300);
    color: var(--neutral-700);

    &:hover {
      background: var(--neutral-200);
    }
  `,

  confirmDeleteButton: css`
    background: #dc2626;
    border: none;
    color: white;

    &:hover {
      background: #b91c1c;
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `,

  dateInfo: css`
    font-size: 0.8rem;
    color: var(--neutral-500);
  `,
};

export const BackofficeUsersTable: FunctionComponent = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [emailFilter, setEmailFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | ''>('');
  const [activeFilter, setActiveFilter] = useState<string>('');
  const [searchTimeout, setSearchTimeout] = useState<ReturnType<typeof setTimeout> | null>(null);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<{ uuid: string; email: string } | null>(null);
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const { data, isLoading, error, refetch } = useBackofficeUsers({
    page,
    limit: 20,
    email: emailFilter || undefined,
    role: roleFilter || undefined,
    isActive: activeFilter ? activeFilter === 'true' : undefined,
  });

  const { data: emailAccounts = [] } = useEmailAccounts();

  const linkedEmailByUuid = emailAccounts.reduce<Record<string, string>>((acc, account) => {
    if (account.backofficeUserUuid) {
      acc[account.backofficeUserUuid] = account.email;
    }
    return acc;
  }, {});

  const deleteUserMutation = useDeleteBackofficeUser();

  const handleSearchChange = (value: string) => {
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }
    const timeout = setTimeout(() => {
      setEmailFilter(value);
      setPage(1);
    }, 500);
    setSearchTimeout(timeout);
  };

  const handleDeleteClick = (user: { uuid: string; email: string }) => {
    setUserToDelete(user);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;

    try {
      await deleteUserMutation.mutateAsync(userToDelete.uuid);
      setDeleteModalOpen(false);
      setUserToDelete(null);
      refetch();
    } catch (err) {
      setDeleteModalOpen(false);
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao excluir usuário');
      setErrorModalOpen(true);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const users = data?.users || [];
  const totalPages = data?.totalPages || 1;
  const total = data?.total || 0;

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <h2 className={styles.title}>Usuários do Backoffice</h2>
        <motion.button
          className={styles.createButton}
          onClick={() => navigate('/backoffice-users/create')}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <FaPlus size={14} />
          Novo Usuário
        </motion.button>
      </div>

      {/* Filters */}
      <div className={styles.filters}>
        <div className={styles.searchContainer}>
          <FaSearch className={styles.searchIcon} size={14} />
          <input
            type="text"
            placeholder="Buscar por email..."
            className={styles.searchInput}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>
        <select
          className={styles.filterSelect}
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value as UserRole | '');
            setPage(1);
          }}
        >
          <option value="">Todos os cargos</option>
          <option value="admin">Admin</option>
          <option value="worker">Worker</option>
        </select>
        <select
          className={styles.filterSelect}
          value={activeFilter}
          onChange={(e) => {
            setActiveFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Todos os status</option>
          <option value="true">Ativo</option>
          <option value="false">Inativo</option>
        </select>
      </div>

      {/* Table */}
      <div className={styles.tableContainer}>
        {isLoading && <div className={styles.loading}>Carregando usuários...</div>}

        {error && <div className={styles.error}>Erro ao carregar usuários</div>}

        {!isLoading && !error && users.length === 0 && (
          <div className={styles.emptyState}>
            <FaUser size={32} />
            <span>Nenhum usuário encontrado</span>
          </div>
        )}

        {!isLoading && !error && users.length > 0 && (
          <>
            {/* Desktop Table */}
            <div className={styles.desktopView}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th className={styles.colEmail}>Email</th>
                    <th className={cx(styles.colLinkedEmail, styles.hideLinkedEmail)}>Email vinculado</th>
                    <th className={styles.colRole}>Cargo</th>
                    <th className={styles.colStatus}>Status</th>
                    <th className={cx(styles.colDate, styles.hideTablet)}>Último Login</th>
                    <th className={cx(styles.colDate, styles.hideTablet)}>Criado em</th>
                    <th className={styles.colActions}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.uuid}>
                      <td className={cx(styles.email, styles.colEmail)}>{user.email}</td>
                      <td className={cx(styles.linkedEmailCell, styles.colLinkedEmail, styles.hideLinkedEmail)}>
                        {linkedEmailByUuid[user.uuid] ? (
                          <span className={styles.linkedEmail}>{linkedEmailByUuid[user.uuid]}</span>
                        ) : (
                          <span className={styles.linkedEmailEmpty}>—</span>
                        )}
                      </td>
                      <td className={styles.colRole}>
                        <span
                          className={cx(styles.roleBadge, user.role === 'admin' ? styles.roleAdmin : styles.roleWorker)}
                        >
                          {user.role === 'admin' ? <FaUserShield size={12} /> : <FaUser size={12} />}
                          {user.role === 'admin' ? 'Admin' : 'Worker'}
                        </span>
                      </td>
                      <td className={styles.colStatus}>
                        <span
                          className={cx(styles.statusBadge, user.isActive ? styles.statusActive : styles.statusInactive)}
                        >
                          {user.isActive ? <FaCheck size={10} /> : <FaTimes size={10} />}
                          {user.isActive ? 'Ativo' : 'Inativo'}
                        </span>
                      </td>
                      <td className={cx(styles.dateInfo, styles.colDate, styles.hideTablet)}>{formatDate(user.lastLoginAt)}</td>
                      <td className={cx(styles.dateInfo, styles.colDate, styles.hideTablet)}>{formatDate(user.createdAt)}</td>
                      <td className={styles.colActions}>
                        <div className={styles.actions}>
                          <motion.button
                            className={cx(styles.actionButton, styles.editButton)}
                            onClick={() => navigate(`/backoffice-users/${user.uuid}/edit`)}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            title="Editar"
                          >
                            <FaEdit size={14} />
                          </motion.button>
                          <motion.button
                            className={cx(styles.actionButton, styles.deleteButton)}
                            onClick={() => handleDeleteClick({ uuid: user.uuid, email: user.email })}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            title="Excluir"
                          >
                            <FaTrash size={14} />
                          </motion.button>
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
                  <motion.div
                    key={user.uuid}
                    className={styles.mobileCard}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className={styles.mobileCardHeader}>
                      <span className={styles.mobileCardEmail}>{user.email}</span>
                      <span className={styles.mobileLinkedEmail}>
                        {linkedEmailByUuid[user.uuid] || '—'}
                      </span>
                    </div>
                    <div className={styles.mobileCardMeta}>
                      <span
                        className={cx(styles.roleBadge, user.role === 'admin' ? styles.roleAdmin : styles.roleWorker)}
                      >
                        {user.role === 'admin' ? <FaUserShield size={12} /> : <FaUser size={12} />}
                        {user.role === 'admin' ? 'Admin' : 'Worker'}
                      </span>
                      <span
                        className={cx(styles.statusBadge, user.isActive ? styles.statusActive : styles.statusInactive)}
                      >
                        {user.isActive ? <FaCheck size={10} /> : <FaTimes size={10} />}
                        {user.isActive ? 'Ativo' : 'Inativo'}
                      </span>
                    </div>
                    <div className={styles.mobileCardDates}>
                      <span>Último login: {formatDate(user.lastLoginAt)}</span>
                      <span>Criado em: {formatDate(user.createdAt)}</span>
                    </div>
                    <div className={styles.mobileCardActions}>
                      <motion.button
                        className={cx(styles.actionButton, styles.editButton)}
                        onClick={() => navigate(`/backoffice-users/${user.uuid}/edit`)}
                        whileTap={{ scale: 0.95 }}
                      >
                        <FaEdit size={14} />
                        Editar
                      </motion.button>
                      <motion.button
                        className={cx(styles.actionButton, styles.deleteButton)}
                        onClick={() => handleDeleteClick({ uuid: user.uuid, email: user.email })}
                        whileTap={{ scale: 0.95 }}
                      >
                        <FaTrash size={14} />
                        Excluir
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Pagination */}
            <div className={styles.pagination}>
              <span className={styles.paginationInfo}>
                Mostrando {users.length} de {total} usuários
              </span>
              <div className={styles.paginationButtons}>
                <button
                  className={styles.paginationButton}
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                >
                  <FaChevronLeft size={14} />
                </button>
                <button
                  className={styles.paginationButton}
                  onClick={() => setPage(page + 1)}
                  disabled={page >= totalPages}
                >
                  <FaChevronRight size={14} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={deleteModalOpen} onClose={() => setDeleteModalOpen(false)}>
        <div className={styles.modalContent}>
          <h3 className={styles.modalTitle}>Confirmar exclusão</h3>
          <p className={styles.modalDescription}>
            Tem certeza que deseja excluir o usuário <strong>{userToDelete?.email}</strong>?
            Esta ação não pode ser desfeita.
          </p>
          <div className={styles.modalButtons}>
            <button
              className={cx(styles.modalButton, styles.cancelButton)}
              onClick={() => setDeleteModalOpen(false)}
            >
              Cancelar
            </button>
            <button
              className={cx(styles.modalButton, styles.confirmDeleteButton)}
              onClick={handleConfirmDelete}
              disabled={deleteUserMutation.isPending}
            >
              {deleteUserMutation.isPending ? 'Excluindo...' : 'Excluir'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Error Modal */}
      <Modal isOpen={errorModalOpen} onClose={() => setErrorModalOpen(false)}>
        <div className={styles.modalContent}>
          <h3 className={styles.modalTitle}>Erro</h3>
          <p className={styles.modalDescription}>{errorMessage}</p>
          <div className={styles.modalButtons}>
            <button
              className={cx(styles.modalButton, styles.cancelButton)}
              onClick={() => setErrorModalOpen(false)}
            >
              Fechar
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default BackofficeUsersTable;
