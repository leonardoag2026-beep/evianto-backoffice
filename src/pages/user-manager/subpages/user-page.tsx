import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { css } from '@emotion/css';
import { motion } from 'framer-motion';

/* Icons */
import {
  FaUser,
  FaArrowLeft,
  FaTrash,
  FaArchive,
  FaBoxOpen,
  FaShoppingBag,
  FaCheckCircle,
  FaClock,
  FaTimesCircle,
  FaExclamationTriangle,
} from 'react-icons/fa';

/* Components */
import { Modal } from '../../../shared/components/modal';

/* Services */
import { customersAuthService } from '../../../api/services/customers-auth.service';
import type { CustomerAuthUser } from '../../../api/services/customers-auth.service';
import { ordersService } from '../../../api/services/orders.service';
import type { Order } from '../../../api/services/orders.service';

const styles = {
  container: css`
    /* Padding handled by parent user-manager.tsx */
  `,

  loadingContainer: css`
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 400px;
  `,

  loading: css`
    background: white;
    padding: 2rem 3rem;
    border-radius: 12px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    font-size: 1rem;
    font-weight: 500;
    color: var(--primary-500);
  `,

  errorContainer: css`
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    min-height: 400px;
    gap: 1rem;
  `,

  error: css`
    background: white;
    padding: 2rem 3rem;
    border-radius: 12px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    font-size: 1rem;
    font-weight: 500;
    color: #ef4444;
  `,

  header: css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: var(--spacing-xl);
    gap: 1rem;
    flex-wrap: wrap;

    @media (max-width: 640px) {
      flex-direction: column;
      align-items: stretch;
    }
  `,

  headerLeft: css`
    display: flex;
    align-items: center;
    gap: 1rem;
    flex-wrap: wrap;

    @media (max-width: 640px) {
      gap: 0.75rem;
    }
  `,

  backButton: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    background: white;
    color: var(--neutral-500);
    border: 1px solid var(--neutral-200);
    padding: 0.75rem 1rem;
    border-radius: 8px;
    font-weight: 500;
    font-size: 0.875rem;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      border-color: var(--primary-400);
      color: var(--primary-500);
    }
  `,

  title: css`
    display: flex;
    align-items: center;
    gap: 0.75rem;
    color: var(--neutral-800);

    h1 {
      font-size: var(--fs-700);
      font-weight: 600;
      margin: 0;

      @media (max-width: 640px) {
        font-size: var(--fs-500);
      }
    }
  `,

  titleIcon: css`
    color: var(--primary-500);
    width: 40px;
    height: 40px;
    flex-shrink: 0;

    @media (max-width: 640px) {
      width: 28px;
      height: 28px;
    }
  `,

  headerActions: css`
    display: flex;
    gap: 0.75rem;
    flex-wrap: wrap;

    @media (max-width: 640px) {
      > button {
        flex: 1;
        justify-content: center;
      }
    }
  `,

  archiveButton: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.25rem;
    border-radius: 8px;
    font-weight: 500;
    font-size: 0.875rem;
    cursor: pointer;
    border: 1px solid;
    transition: all 0.2s ease;

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `,

  archiveBtnStyle: css`
    background: #fffbeb;
    color: #d97706;
    border-color: #fde68a;

    &:hover:not(:disabled) {
      background: #fef3c7;
      border-color: #d97706;
    }
  `,

  unarchiveBtnStyle: css`
    background: #ecfdf5;
    color: #059669;
    border-color: #a7f3d0;

    &:hover:not(:disabled) {
      background: #d1fae5;
      border-color: #059669;
    }
  `,

  deleteButton: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    background: white;
    color: #ef4444;
    border: 1px solid #fecaca;
    padding: 0.75rem 1.25rem;
    border-radius: 8px;
    font-weight: 500;
    font-size: 0.875rem;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      background: #fef2f2;
      border-color: #ef4444;
    }
  `,

  content: css`
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  `,

  infoCard: css`
    background: white;
    border-radius: 12px;
    padding: 2rem;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);

    @media (max-width: 640px) {
      padding: 1.25rem;
    }
  `,

  infoGrid: css`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    gap: 1.5rem;

    @media (max-width: 640px) {
      grid-template-columns: 1fr;
      gap: 1rem;
    }
  `,

  infoField: css`
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  `,

  infoLabel: css`
    font-size: 0.8rem;
    color: var(--neutral-500);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  `,

  infoValue: css`
    font-size: 1rem;
    color: var(--neutral-800);
    font-weight: 500;
  `,

  archivedBadge: css`
    display: inline-block;
    background: #fef3c7;
    color: #d97706;
    padding: 0.25rem 0.75rem;
    border-radius: 4px;
    font-size: 0.85rem;
    font-weight: 600;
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

    @media (max-width: 480px) {
      flex-direction: column;
      align-items: stretch;

      > button {
        justify-content: center;
      }
    }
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

  archiveModalIcon: css`
    display: flex;
    justify-content: center;
    align-items: center;
    width: 64px;
    height: 64px;
    margin: 0 auto 1rem;
    border-radius: 50%;
    background: linear-gradient(135deg, #fbbf24 0%, #d97706 100%);
    color: white;
  `,

  archiveModalButton: css`
    padding: 0.75rem 2rem;
    border-radius: 8px;
    font-weight: 500;
    font-size: 0.875rem;
    cursor: pointer;
    background: #d97706;
    color: white;
    border: none;
    transition: all 0.2s ease;

    &:hover {
      background: #b45309;
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `,
};

export default function UserPage() {
  const navigate = useNavigate();
  const { userId } = useParams<{ userId: string }>();

  const [user, setUser] = useState<CustomerAuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [errorModalMessage, setErrorModalMessage] = useState('');

  useEffect(() => {
    if (userId) {
      fetchUser();
    }
  }, [userId]);

  const fetchUser = async () => {
    if (!userId) return;

    try {
      setLoading(true);
      setError(null);
      const userData = await customersAuthService.getById(userId);
      setUser(userData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar usuário');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = () => {
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!userId) return;

    try {
      setDeleting(true);
      await customersAuthService.remove(userId);
      navigate('/users');
    } catch (err) {
      setDeleteModalOpen(false);
      setDeleting(false);
      setErrorModalMessage(err instanceof Error ? err.message : 'Erro ao excluir usuário');
      setErrorModalOpen(true);
    }
  };

  const handleArchive = async () => {
    if (!userId) return;

    try {
      setArchiving(true);
      const updated = await customersAuthService.archive(userId);
      setUser(updated);
    } catch (err) {
      setErrorModalMessage(err instanceof Error ? err.message : 'Erro ao arquivar usuário');
      setErrorModalOpen(true);
    } finally {
      setArchiving(false);
    }
  };

  const handleUnarchive = async () => {
    if (!userId) return;

    try {
      setArchiving(true);
      const updated = await customersAuthService.unarchive(userId);
      setUser(updated);
    } catch (err) {
      setErrorModalMessage(err instanceof Error ? err.message : 'Erro ao desarquivar usuário');
      setErrorModalOpen(true);
    } finally {
      setArchiving(false);
    }
  };

  const formatDate = (dateString?: string | null) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingContainer}>
          <div className={styles.loading}>Carregando cliente...</div>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className={styles.container}>
        <div className={styles.errorContainer}>
          <div className={styles.error}>{error || 'Usuário não encontrado'}</div>
          <button className={styles.backButton} onClick={() => navigate('/users')}>
            <FaArrowLeft size={14} />
            Voltar para lista
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <button className={styles.backButton} onClick={() => navigate('/users')}>
            <FaArrowLeft size={14} />
            Voltar
          </button>
          <div className={styles.title}>
            <FaUser className={styles.titleIcon} />
            <h1>Detalhes do Cliente</h1>
          </div>
        </div>

        <div className={styles.headerActions}>
          {user.deletedAt ? (
            <button
              className={`${styles.archiveButton} ${styles.unarchiveBtnStyle}`}
              onClick={handleUnarchive}
              disabled={archiving}
            >
              <FaBoxOpen size={14} />
              {archiving ? 'Desarquivando...' : 'Desarquivar'}
            </button>
          ) : (
            <button
              className={`${styles.archiveButton} ${styles.archiveBtnStyle}`}
              onClick={handleArchive}
              disabled={archiving}
            >
              <FaArchive size={14} />
              {archiving ? 'Arquivando...' : 'Arquivar'}
            </button>
          )}
          <button className={styles.deleteButton} onClick={handleDeleteClick}>
            <FaTrash size={14} />
            Excluir
          </button>
        </div>
      </div>

      <div className={styles.content}>
        <motion.div
          className={styles.infoCard}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className={styles.infoGrid}>
            <div className={styles.infoField}>
              <span className={styles.infoLabel}>Email</span>
              <span className={styles.infoValue}>
                {user.email}
                {user.deletedAt && <span className={styles.archivedBadge} style={{ marginLeft: '0.75rem' }}>Arquivado</span>}
              </span>
            </div>
            <div className={styles.infoField}>
              <span className={styles.infoLabel}>Status</span>
              <span className={styles.infoValue}>
                {user.isVerified ? (
                  <><FaCheckCircle style={{ color: '#16a34a', marginRight: '0.25rem' }} size={14} /> Verificado</>
                ) : (
                  <><FaTimesCircle style={{ color: 'var(--neutral-400)', marginRight: '0.25rem' }} size={14} /> Não verificado</>
                )}
              </span>
            </div>
            <div className={styles.infoField}>
              <span className={styles.infoLabel}>Logins</span>
              <span className={styles.infoValue}>{user.loginCount}</span>
            </div>
            <div className={styles.infoField}>
              <span className={styles.infoLabel}>Último login</span>
              <span className={styles.infoValue}>{formatDate(user.lastLoginAt)}</span>
            </div>
            <div className={styles.infoField}>
              <span className={styles.infoLabel}>Verificado em</span>
              <span className={styles.infoValue}>{formatDate(user.verifiedAt)}</span>
            </div>
            <div className={styles.infoField}>
              <span className={styles.infoLabel}>Criado em</span>
              <span className={styles.infoValue}>{formatDate(user.createdAt)}</span>
            </div>
            <div className={styles.infoField}>
              <span className={styles.infoLabel}>UUID</span>
              <span className={styles.infoValue} style={{ fontSize: '0.8rem', fontFamily: 'monospace' }}>{user.uuid}</span>
            </div>
          </div>
        </motion.div>
      </div>

      <Modal isOpen={deleteModalOpen} onClose={() => setDeleteModalOpen(false)} size="sm">
        <div className={styles.deleteModalContent}>
          <h2 className={styles.deleteModalTitle}>Excluir Cliente</h2>
          <p className={styles.deleteModalMessage}>
            Tem certeza que deseja excluir permanentemente <strong>{user.email}</strong>?
            <br />
            <span style={{ color: '#ef4444', fontSize: '0.85rem' }}>
              Esta ação não pode ser desfeita. Considere arquivar o usuário.
            </span>
          </p>
          <div className={styles.deleteModalActions}>
            <button
              className={styles.deleteModalCancel}
              onClick={() => setDeleteModalOpen(false)}
              disabled={deleting}
            >
              Cancelar
            </button>
            <button
              className={styles.deleteModalConfirm}
              onClick={handleDeleteConfirm}
              disabled={deleting}
            >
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
}
