import { useEffect } from 'react';
import { css } from '@emotion/css';
import { motion } from 'framer-motion';
import {
  FaTasks,
  FaUser,
  FaCalendarAlt,
  FaClock,
  FaInfoCircle,
  FaTimes,
  FaPlay,
  FaPaperPlane,
  FaRedo,
  FaSpinner,
  FaHistory,
  FaArrowRight,
  FaComment,
} from 'react-icons/fa';
import { Modal } from '../../../shared/components/modal';
import { useTask } from '../hooks/task-manager.hooks';
import type { TaskWithHistory, TaskStatus, TaskPriority } from '../../../api/services/tasks.service';

const styles = {
  container: css`
    padding: 1.5rem;
    max-width: 600px;
  `,

  header: css`
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 1.5rem;
    gap: 1rem;
  `,

  titleSection: css`
    flex: 1;
  `,

  title: css`
    font-size: 1.25rem;
    font-weight: 600;
    color: var(--neutral-800);
    margin: 0 0 0.5rem 0;
  `,

  badges: css`
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
  `,

  closeButton: css`
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border: none;
    background: var(--neutral-100);
    border-radius: 8px;
    color: var(--neutral-500);
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      background: var(--neutral-200);
      color: var(--neutral-700);
    }
  `,

  statusBadge: css`
    padding: 4px 10px;
    border-radius: 12px;
    font-size: 0.75rem;
    font-weight: 500;
  `,

  statusPending: css`
    background: #fef3c7;
    color: #92400e;
  `,

  statusInProgress: css`
    background: #dbeafe;
    color: #1e40af;
  `,

  statusUnderReview: css`
    background: #e9d5ff;
    color: #7c3aed;
  `,

  statusCompleted: css`
    background: #d1fae5;
    color: #065f46;
  `,

  statusReturned: css`
    background: #fee2e2;
    color: #991b1b;
  `,

  priorityBadge: css`
    padding: 4px 10px;
    border-radius: 12px;
    font-size: 0.75rem;
    font-weight: 500;
  `,

  priorityLow: css`
    background: var(--neutral-100);
    color: var(--neutral-600);
  `,

  priorityMedium: css`
    background: #fef3c7;
    color: #92400e;
  `,

  priorityHigh: css`
    background: #fed7aa;
    color: #c2410c;
  `,

  priorityUrgent: css`
    background: #fee2e2;
    color: #991b1b;
  `,

  section: css`
    margin-bottom: 1.25rem;
  `,

  sectionLabel: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.8rem;
    font-weight: 500;
    color: var(--neutral-500);
    margin-bottom: 0.5rem;
    text-transform: uppercase;
    letter-spacing: 0.5px;

    svg {
      color: var(--neutral-400);
    }
  `,

  sectionContent: css`
    font-size: 0.95rem;
    color: var(--neutral-700);
    line-height: 1.6;
  `,

  description: css`
    background: var(--neutral-50);
    padding: 1rem;
    border-radius: 8px;
    font-size: 0.9rem;
    color: var(--neutral-700);
    line-height: 1.6;
    white-space: pre-wrap;
  `,

  noDescription: css`
    color: var(--neutral-400);
    font-style: italic;
  `,

  infoGrid: css`
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;

    @media (max-width: 480px) {
      grid-template-columns: 1fr;
    }
  `,

  infoItem: css`
    background: var(--neutral-50);
    padding: 0.75rem 1rem;
    border-radius: 8px;
  `,

  infoLabel: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.75rem;
    font-weight: 500;
    color: var(--neutral-500);
    margin-bottom: 0.25rem;

    svg {
      font-size: 0.7rem;
    }
  `,

  infoValue: css`
    font-size: 0.9rem;
    font-weight: 500;
    color: var(--neutral-700);
  `,

  overdue: css`
    color: #dc2626;
  `,

  divider: css`
    height: 1px;
    background: var(--neutral-100);
    margin: 1.25rem 0;
  `,

  footer: css`
    display: flex;
    gap: 0.75rem;
    justify-content: flex-end;
    padding-top: 1rem;
    border-top: 1px solid var(--neutral-100);
  `,

  button: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.625rem 1rem;
    border-radius: 8px;
    font-weight: 500;
    font-size: 0.875rem;
    cursor: pointer;
    transition: all 0.2s ease;
  `,

  secondaryButton: css`
    background: white;
    color: var(--neutral-600);
    border: 1px solid var(--neutral-200);

    &:hover {
      background: var(--neutral-50);
    }
  `,

  primaryButton: css`
    background: var(--primary-500);
    color: white;
    border: none;

    &:hover {
      background: var(--primary-600);
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `,

  returnCount: css`
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    background: #fef3c7;
    color: #92400e;
    padding: 2px 8px;
    border-radius: 10px;
    font-size: 0.75rem;
    font-weight: 500;
  `,

  loadingContainer: css`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 3rem;
    gap: 1rem;
  `,

  spinner: css`
    animation: spin 1s linear infinite;
    color: var(--primary-500);

    @keyframes spin {
      from {
        transform: rotate(0deg);
      }
      to {
        transform: rotate(360deg);
      }
    }
  `,

  loadingText: css`
    color: var(--neutral-500);
    font-size: 0.9rem;
  `,

  errorContainer: css`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 2rem;
    gap: 1rem;
    text-align: center;
  `,

  errorText: css`
    color: #dc2626;
    font-size: 0.9rem;
  `,

  retryButton: css`
    padding: 0.5rem 1rem;
    background: var(--primary-500);
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-size: 0.875rem;
    margin-top: 0.5rem;

    &:hover {
      background: var(--primary-600);
    }
  `,

  historySection: css`
    margin-top: 1.5rem;
    border-top: 1px solid var(--neutral-200);
    padding-top: 1rem;
  `,

  historyTitle: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--neutral-700);
    margin-bottom: 1rem;
  `,

  historyList: css`
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    max-height: 200px;
    overflow-y: auto;
    padding-right: 0.5rem;
  `,

  historyItem: css`
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    padding: 0.75rem;
    background: var(--neutral-50);
    border-radius: 6px;
    border-left: 3px solid var(--primary-400);
  `,

  historyHeader: css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    flex-wrap: wrap;
  `,

  historyTransition: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.8rem;
  `,

  historyFromStatus: css`
    padding: 0.15rem 0.5rem;
    background: var(--neutral-200);
    border-radius: 4px;
    font-size: 0.75rem;
    color: var(--neutral-600);
  `,

  historyArrow: css`
    color: var(--neutral-400);
  `,

  historyToStatus: css`
    padding: 0.15rem 0.5rem;
    background: var(--primary-100);
    border-radius: 4px;
    font-size: 0.75rem;
    color: var(--primary-700);
  `,

  historyMeta: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.75rem;
    color: var(--neutral-500);
  `,

  historyComment: css`
    display: flex;
    align-items: flex-start;
    gap: 0.5rem;
    font-size: 0.8rem;
    color: var(--neutral-600);
    margin-top: 0.25rem;
    padding-top: 0.5rem;
    border-top: 1px dashed var(--neutral-200);
  `,

  emptyHistory: css`
    font-size: 0.8rem;
    color: var(--neutral-500);
    font-style: italic;
    text-align: center;
    padding: 1rem;
  `,
};

const statusLabels: Record<TaskStatus, string> = {
  pending: 'Pendente',
  in_progress: 'Em Progresso',
  under_review: 'Em Revisão',
  completed: 'Concluída',
  returned: 'Devolvida',
};

const priorityLabels: Record<TaskPriority, string> = {
  low: 'Baixa',
  medium: 'Média',
  high: 'Alta',
  urgent: 'Urgente',
};

interface TaskDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  taskId: string | null;
  onStart?: (task: TaskWithHistory) => void;
  onSubmit?: (task: TaskWithHistory) => void;
  actionLoading?: boolean;
}

export function TaskDetailsModal({
  isOpen,
  onClose,
  taskId,
  onStart,
  onSubmit,
  actionLoading = false,
}: TaskDetailsModalProps) {
  const { task, loading, error, refresh } = useTask(isOpen ? taskId || undefined : undefined);

  // Refresh task when modal opens
  useEffect(() => {
    if (isOpen && taskId) {
      refresh();
    }
  }, [isOpen, taskId]);

  const getStatusStyle = (status: TaskStatus) => {
    switch (status) {
      case 'pending':
        return styles.statusPending;
      case 'in_progress':
        return styles.statusInProgress;
      case 'under_review':
        return styles.statusUnderReview;
      case 'completed':
        return styles.statusCompleted;
      case 'returned':
        return styles.statusReturned;
      default:
        return '';
    }
  };

  const getPriorityStyle = (priority: TaskPriority) => {
    switch (priority) {
      case 'low':
        return styles.priorityLow;
      case 'medium':
        return styles.priorityMedium;
      case 'high':
        return styles.priorityHigh;
      case 'urgent':
        return styles.priorityUrgent;
      default:
        return '';
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Não definido';
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatDateTime = (dateString: string | null) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Loading state
  if (loading) {
    return (
      <Modal isOpen={isOpen} onClose={onClose}>
        <div className={styles.container}>
          <div className={styles.loadingContainer}>
            <FaSpinner className={styles.spinner} size={32} />
            <span>Carregando detalhes...</span>
          </div>
        </div>
      </Modal>
    );
  }

  // Error state
  if (error) {
    return (
      <Modal isOpen={isOpen} onClose={onClose}>
        <div className={styles.container}>
          <div className={styles.loadingContainer}>
            <span style={{ color: 'var(--danger-500)' }}>Erro ao carregar tarefa</span>
            <button
              className={styles.retryButton}
              onClick={() => refresh()}
            >
              Tentar novamente
            </button>
          </div>
        </div>
      </Modal>
    );
  }

  // No task loaded
  if (!task) {
    return null;
  }

  const isOverdue = () => {
    if (!task.dueDate || task.status === 'completed') return false;
    return new Date(task.dueDate) < new Date();
  };

  const canStart = task.status === 'pending' || task.status === 'returned';
  const canSubmit = task.status === 'in_progress';

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className={styles.container}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.titleSection}>
            <h2 className={styles.title}>{task.title}</h2>
            <div className={styles.badges}>
              <span className={`${styles.statusBadge} ${getStatusStyle(task.status)}`}>
                {statusLabels[task.status]}
              </span>
              <span className={`${styles.priorityBadge} ${getPriorityStyle(task.priority)}`}>
                {priorityLabels[task.priority]}
              </span>
              {task.returnCount > 0 && (
                <span className={styles.returnCount}>
                  <FaRedo size={10} />
                  {task.returnCount}x devolvida
                </span>
              )}
            </div>
          </div>
          <button className={styles.closeButton} onClick={onClose}>
            <FaTimes size={14} />
          </button>
        </div>

        {/* Description */}
        <div className={styles.section}>
          <div className={styles.sectionLabel}>
            <FaInfoCircle size={12} />
            Descrição
          </div>
          {task.description ? (
            <div className={styles.description}>{task.description}</div>
          ) : (
            <div className={`${styles.description} ${styles.noDescription}`}>
              Nenhuma descrição fornecida.
            </div>
          )}
        </div>

        {/* Info Grid */}
        <div className={styles.infoGrid}>
          <div className={styles.infoItem}>
            <div className={styles.infoLabel}>
              <FaUser />
              Criado por
            </div>
            <div className={styles.infoValue}>
              {task.createdBy?.email || 'Desconhecido'}
            </div>
          </div>

          <div className={styles.infoItem}>
            <div className={styles.infoLabel}>
              <FaCalendarAlt />
              Prazo
            </div>
            <div className={`${styles.infoValue} ${isOverdue() ? styles.overdue : ''}`}>
              {formatDate(task.dueDate)}
              {isOverdue() && ' (Atrasado)'}
            </div>
          </div>

          <div className={styles.infoItem}>
            <div className={styles.infoLabel}>
              <FaClock />
              Criado em
            </div>
            <div className={styles.infoValue}>{formatDateTime(task.createdAt)}</div>
          </div>

          {task.startedAt && (
            <div className={styles.infoItem}>
              <div className={styles.infoLabel}>
                <FaPlay />
                Iniciado em
              </div>
              <div className={styles.infoValue}>{formatDateTime(task.startedAt)}</div>
            </div>
          )}

          {task.submittedAt && (
            <div className={styles.infoItem}>
              <div className={styles.infoLabel}>
                <FaPaperPlane />
                Enviado em
              </div>
              <div className={styles.infoValue}>{formatDateTime(task.submittedAt)}</div>
            </div>
          )}

          {task.completedAt && (
            <div className={styles.infoItem}>
              <div className={styles.infoLabel}>
                <FaTasks />
                Concluído em
              </div>
              <div className={styles.infoValue}>{formatDateTime(task.completedAt)}</div>
            </div>
          )}
        </div>

        {/* History Section */}
        {task.history && task.history.length > 0 && (
          <div className={styles.historySection}>
            <div className={styles.historyTitle}>
              <FaHistory size={12} />
              Histórico
            </div>
            <div className={styles.historyList}>
              {task.history.map((entry) => (
                <div key={entry.id} className={styles.historyItem}>
                  <div className={styles.historyHeader}>
                    <div className={styles.historyTransition}>
                      {entry.fromStatus && (
                        <>
                          <span className={styles.historyFromStatus}>
                            {statusLabels[entry.fromStatus]}
                          </span>
                          <FaArrowRight className={styles.historyArrow} size={10} />
                        </>
                      )}
                      <span className={styles.historyToStatus}>
                        {statusLabels[entry.toStatus]}
                      </span>
                    </div>
                    <div className={styles.historyMeta}>
                      {entry.changedBy?.email && (
                        <span>{entry.changedBy.email}</span>
                      )}
                      <span>•</span>
                      <span>{formatDateTime(entry.createdAt)}</span>
                    </div>
                  </div>
                  {entry.comment && (
                    <div className={styles.historyComment}>
                      <FaComment size={10} />
                      {entry.comment}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer with actions */}
        <div className={styles.footer}>
          <button
            className={`${styles.button} ${styles.secondaryButton}`}
            onClick={onClose}
          >
            Fechar
          </button>
          {canStart && onStart && (
            <motion.button
              className={`${styles.button} ${styles.primaryButton}`}
              onClick={() => onStart(task)}
              disabled={actionLoading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <FaPlay size={12} />
              Iniciar Tarefa
            </motion.button>
          )}
          {canSubmit && onSubmit && (
            <motion.button
              className={`${styles.button} ${styles.primaryButton}`}
              onClick={() => onSubmit(task)}
              disabled={actionLoading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <FaPaperPlane size={12} />
              Enviar para Revisão
            </motion.button>
          )}
        </div>
      </div>
    </Modal>
  );
}
