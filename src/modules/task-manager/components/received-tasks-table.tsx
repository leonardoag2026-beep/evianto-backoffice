import { useState } from 'react';
import type { FunctionComponent } from 'react';
import { css } from '@emotion/css';
import { motion } from 'framer-motion';

/* Icons */
import {
  FaEye,
  FaPlay,
  FaPaperPlane,
  FaChevronLeft,
  FaChevronRight,
  FaExclamationTriangle,
} from 'react-icons/fa';

/* Components */
import { Modal } from '../../../shared/components/modal';
import { TaskDetailsModal } from './task-details-modal';

/* Hooks */
import { useAuth } from '../../../modules/auth/hooks/auth.hooks';
import { useTasks, useTaskActions } from '../hooks/task-manager.hooks';

/* Types */
import type { Task, TaskWithHistory, TaskStatus, TaskPriority } from '../../../api/services/tasks.service';

interface ReceivedTasksTableProps {
  assignedToId?: number;
}

const styles = {
  container: css`
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  `,

  header: css`
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 1rem;
    min-width: 0;

    @media (max-width: 768px) {
      flex-direction: column;
      align-items: stretch;
    }
  `,

  title: css`
    font-size: 1.25rem;
    font-weight: 600;
    color: var(--neutral-800);
    margin: 0;
  `,

  filters: css`
    display: flex;
    gap: 0.75rem;
    flex-wrap: wrap;
    min-width: 0;

    @media (max-width: 768px) {
      width: 100%;

      > select { flex: 1; min-width: 0; }
    }

    @media (max-width: 480px) {
      flex-direction: column;

      > select { width: 100%; flex: none; }
    }
  `,

  filterSelect: css`
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
    padding: 0.5rem 1rem;
    border: 1px solid var(--neutral-200);
    border-radius: 8px;
    font-size: 0.875rem;
    color: var(--neutral-700);
    background: white;
    cursor: pointer;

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

    @media (max-width: 768px) {
      display: flex;
      flex-direction: column;
    }
  `,

  tableContainer: css`
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
    background: white;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    overflow: hidden;
  `,

  table: css`
    width: 100%;
    border-collapse: collapse;

    th, td {
      padding: 1rem;
      text-align: left;
      border-bottom: 1px solid var(--neutral-100);
    }

    th {
      background: var(--neutral-50);
      font-weight: 600;
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--neutral-500);
    }

    td {
      font-size: 0.9rem;
      color: var(--neutral-700);
    }

    tbody tr:hover {
      background: var(--neutral-50);
    }
  `,

  taskTitle: css`
    font-weight: 500;
    color: var(--neutral-800);
  `,

  statusBadge: css`
    display: inline-flex;
    align-items: center;
    padding: 0.25rem 0.75rem;
    border-radius: 9999px;
    font-size: 0.75rem;
    font-weight: 500;
  `,

  statusPending: css`
    background: #fef3c7;
    color: #d97706;
  `,

  statusInProgress: css`
    background: #dbeafe;
    color: #2563eb;
  `,

  statusUnderReview: css`
    background: #e9d5ff;
    color: #9333ea;
  `,

  statusCompleted: css`
    background: #dcfce7;
    color: #16a34a;
  `,

  statusReturned: css`
    background: #fee2e2;
    color: #dc2626;
  `,

  priorityBadge: css`
    display: inline-flex;
    align-items: center;
    padding: 0.25rem 0.5rem;
    border-radius: 4px;
    font-size: 0.7rem;
    font-weight: 600;
    text-transform: uppercase;
  `,

  priorityLow: css`
    background: var(--neutral-100);
    color: var(--neutral-600);
  `,

  priorityMedium: css`
    background: #dbeafe;
    color: #2563eb;
  `,

  priorityHigh: css`
    background: #fed7aa;
    color: #ea580c;
  `,

  priorityUrgent: css`
    background: #fee2e2;
    color: #dc2626;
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
    border-radius: 6px;
    border: none;
    cursor: pointer;
    transition: all 0.2s ease;
  `,

  viewButton: css`
    background: var(--primary-100);
    color: var(--primary-600);

    &:hover {
      background: var(--primary-200);
    }
  `,

  startButton: css`
    background: #dbeafe;
    color: #2563eb;

    &:hover {
      background: #bfdbfe;
    }
  `,

  submitButton: css`
    background: #e9d5ff;
    color: #9333ea;

    &:hover {
      background: #d8b4fe;
    }
  `,

  emptyState: css`
    padding: 3rem;
    text-align: center;
    color: var(--neutral-500);
  `,

  loading: css`
    padding: 3rem;
    text-align: center;
    color: var(--neutral-500);
  `,

  error: css`
    padding: 2rem;
    text-align: center;
    color: #dc2626;
    background: #fee2e2;
    border-radius: 8px;
  `,

  pagination: css`
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem;
    border-top: 1px solid var(--neutral-100);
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
    color: var(--neutral-500);

    @media (max-width: 480px) {
      display: none;
    }
  `,

  paginationControls: css`
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    gap: 0.5rem;
    min-width: 0;
  `,

  paginationButton: css`
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.25rem;
    padding: 0.5rem 0.75rem;
    border: 1px solid var(--neutral-200);
    border-radius: 6px;
    background: white;
    color: var(--neutral-600);
    font-size: 0.875rem;
    cursor: pointer;
    transition: all 0.2s ease;
    min-width: 0;
    flex: 1 1 auto;

    &:hover:not(:disabled) {
      background: var(--neutral-50);
      border-color: var(--neutral-300);
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    @media (max-width: 480px) {
      font-size: 0.8rem;
      padding: 0.5rem;
    }
  `,

  pageInfo: css`
    font-size: 0.875rem;
    color: var(--neutral-600);
    padding: 0 0.5rem;
    min-width: 0;

    @media (max-width: 480px) {
      width: 100%;
      text-align: center;
      padding: 0.25rem 0;
    }
  `,

  /* Modal Styles */
  modalContent: css`
    padding: 1.5rem;
  `,

  modalTitle: css`
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--neutral-800);
    margin: 0 0 1rem 0;
  `,

  modalText: css`
    color: var(--neutral-600);
    font-size: 0.95rem;
    margin: 0 0 1rem 0;
    line-height: 1.5;
  `,

  modalTextarea: css`
    width: 100%;
    padding: 0.75rem;
    border: 1px solid var(--neutral-200);
    border-radius: 8px;
    font-size: 0.9rem;
    resize: vertical;
    min-height: 100px;

    &:focus {
      outline: none;
      border-color: var(--primary-400);
    }
  `,

  modalActions: css`
    display: flex;
    justify-content: flex-end;
    gap: 0.75rem;
    margin-top: 1.5rem;

    @media (max-width: 480px) {
      flex-direction: column;
      align-items: stretch;

      > button {
        justify-content: center;
      }
    }
  `,

  modalButtonCancel: css`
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

  modalButtonConfirm: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.25rem;
    border-radius: 8px;
    font-weight: 500;
    font-size: 0.875rem;
    cursor: pointer;
    background: var(--primary-500);
    color: white;
    border: none;
    transition: all 0.2s ease;

    &:hover:not(:disabled) {
      background: var(--primary-600);
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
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
    text-align: center;
  `,

  errorModalText: css`
    color: var(--neutral-600);
    font-size: 0.95rem;
    margin: 0 0 1.5rem 0;
    line-height: 1.5;
    text-align: center;
  `,

  errorModalButton: css`
    display: block;
    width: fit-content;
    margin: 0 auto;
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

  hideTablet: css`
    @media (max-width: 1100px) {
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
    width: 100%;
    box-sizing: border-box;
    background: white;
    border-radius: 12px;
    padding: 1rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    min-width: 0;
  `,

  mobileCardHeader: css`
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 0.5rem;
    min-width: 0;

    @media (max-width: 480px) {
      flex-direction: column;
      align-items: flex-start;
    }
  `,

  mobileCardTitle: css`
    font-weight: 600;
    font-size: 0.95rem;
    color: var(--neutral-800);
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
    min-width: 0;
    word-break: break-word;
  `,

  mobileCardActions: css`
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    padding-top: 0.5rem;
    border-top: 1px solid var(--neutral-100);
    min-width: 0;

    > button {
      flex: 1 1 calc(50% - 0.25rem);
      justify-content: center;
      min-width: 0;
      height: 36px;
      font-size: 0.75rem;
      padding: 0 0.5rem;
    }
  `,

  dueDate: css`
    font-size: 0.85rem;
    color: var(--neutral-500);
  `,

  overdue: css`
    color: #dc2626;
    font-weight: 500;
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

const getStatusStyle = (status: TaskStatus): string => {
  const statusStyles: Record<TaskStatus, string> = {
    pending: styles.statusPending,
    in_progress: styles.statusInProgress,
    under_review: styles.statusUnderReview,
    completed: styles.statusCompleted,
    returned: styles.statusReturned,
  };
  return statusStyles[status];
};

const getPriorityStyle = (priority: TaskPriority): string => {
  const priorityStyles: Record<TaskPriority, string> = {
    low: styles.priorityLow,
    medium: styles.priorityMedium,
    high: styles.priorityHigh,
    urgent: styles.priorityUrgent,
  };
  return priorityStyles[priority];
};

export const ReceivedTasksTable: FunctionComponent<ReceivedTasksTableProps> = ({
  assignedToId,
}) => {
  const { user } = useAuth();
  const { tasks, pagination, loading, error, filters, setFilters, setPage, refresh } = useTasks({
    assignedToId: assignedToId ?? user?.id,
  });
  const { startTask, submitTask, loading: actionLoading } = useTaskActions();

  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [taskToSubmit, setTaskToSubmit] = useState<Task | TaskWithHistory | null>(null);
  const [submitComment, setSubmitComment] = useState('');
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const handleViewDetails = (task: Task) => {
    setSelectedTask(task);
    setDetailsModalOpen(true);
  };

  const handleStartTask = async (task: Task | TaskWithHistory) => {
    try {
      await startTask(task.uuid);
      setDetailsModalOpen(false);
      refresh();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao iniciar tarefa');
      setErrorModalOpen(true);
    }
  };

  const handleSubmitClick = (task: Task | TaskWithHistory) => {
    setDetailsModalOpen(false);
    setTaskToSubmit(task);
    setSubmitComment('');
    setSubmitModalOpen(true);
  };

  const handleSubmitConfirm = async () => {
    if (!taskToSubmit) return;

    try {
      await submitTask(taskToSubmit.uuid, submitComment || undefined);
      setSubmitModalOpen(false);
      setTaskToSubmit(null);
      refresh();
    } catch (err) {
      setSubmitModalOpen(false);
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao enviar tarefa');
      setErrorModalOpen(true);
    }
  };

  const formatDueDate = (dateString: string | null) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    const now = new Date();
    const isOverdue = date < now;
    const formatted = date.toLocaleDateString('pt-BR');
    return (
      <span className={`${styles.dueDate} ${isOverdue ? styles.overdue : ''}`}>
        {formatted}
      </span>
    );
  };

  const canStart = (task: Task) => task.status === 'pending' || task.status === 'returned';
  const canSubmit = (task: Task) => task.status === 'in_progress';

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <h2 className={styles.title}>Minhas Tarefas</h2>
        <div className={styles.filters}>
          <select
            className={styles.filterSelect}
            value={filters.status || ''}
            onChange={(e) => setFilters({ status: e.target.value as TaskStatus || undefined })}
          >
            <option value="">Todos os status</option>
            <option value="pending">Pendente</option>
            <option value="in_progress">Em Progresso</option>
            <option value="under_review">Em Revisão</option>
            <option value="returned">Devolvida</option>
            <option value="completed">Concluída</option>
          </select>
          <select
            className={styles.filterSelect}
            value={filters.priority || ''}
            onChange={(e) => setFilters({ priority: e.target.value as TaskPriority || undefined })}
          >
            <option value="">Todas as prioridades</option>
            <option value="low">Baixa</option>
            <option value="medium">Média</option>
            <option value="high">Alta</option>
            <option value="urgent">Urgente</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className={styles.tableContainer}>
        {loading && <div className={styles.loading}>Carregando tarefas...</div>}

        {error && <div className={styles.error}>{error}</div>}

        {!loading && !error && tasks.length === 0 && (
          <div className={styles.emptyState}>Nenhuma tarefa encontrada</div>
        )}

        {!loading && !error && tasks.length > 0 && (
          <>
            {/* Desktop Table */}
            <div className={styles.desktopView}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Título</th>
                    <th>Status</th>
                    <th className={styles.hideTablet}>Prioridade</th>
                    <th className={styles.hideTablet}>Prazo</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((task) => (
                    <motion.tr
                      key={task.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <td className={styles.taskTitle}>{task.title}</td>
                      <td>
                        <span className={`${styles.statusBadge} ${getStatusStyle(task.status)}`}>
                          {statusLabels[task.status]}
                        </span>
                      </td>
                      <td className={styles.hideTablet}>
                        <span className={`${styles.priorityBadge} ${getPriorityStyle(task.priority)}`}>
                          {priorityLabels[task.priority]}
                        </span>
                      </td>
                      <td className={styles.hideTablet}>{formatDueDate(task.dueDate)}</td>
                      <td>
                        <div className={styles.actions}>
                          <button
                            onClick={() => handleViewDetails(task)}
                            className={`${styles.actionButton} ${styles.viewButton}`}
                            title="Ver detalhes"
                          >
                            <FaEye size={14} />
                          </button>
                          {canStart(task) && (
                            <button
                              onClick={() => handleStartTask(task)}
                              className={`${styles.actionButton} ${styles.startButton}`}
                              title="Iniciar tarefa"
                              disabled={actionLoading}
                            >
                              <FaPlay size={12} />
                            </button>
                          )}
                          {canSubmit(task) && (
                            <button
                              onClick={() => handleSubmitClick(task)}
                              className={`${styles.actionButton} ${styles.submitButton}`}
                              title="Enviar para revisão"
                              disabled={actionLoading}
                            >
                              <FaPaperPlane size={12} />
                            </button>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className={styles.mobileView}>
              <div className={styles.mobileCards}>
                {tasks.map((task) => (
                  <motion.div
                    key={task.id}
                    className={styles.mobileCard}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className={styles.mobileCardHeader}>
                      <span className={styles.mobileCardTitle}>{task.title}</span>
                      <div className={styles.mobileCardMeta}>
                        <span className={`${styles.statusBadge} ${getStatusStyle(task.status)}`}>
                          {statusLabels[task.status]}
                        </span>
                        <span className={`${styles.priorityBadge} ${getPriorityStyle(task.priority)}`}>
                          {priorityLabels[task.priority]}
                        </span>
                      </div>
                    </div>
                    <div className={styles.mobileCardDates}>
                      <span>Prazo: {formatDueDate(task.dueDate)}</span>
                    </div>
                    <div className={styles.mobileCardActions}>
                      <button
                        onClick={() => handleViewDetails(task)}
                        className={`${styles.actionButton} ${styles.viewButton}`}
                      >
                        <FaEye size={14} />
                        Ver
                      </button>
                      {canStart(task) && (
                        <button
                          onClick={() => handleStartTask(task)}
                          className={`${styles.actionButton} ${styles.startButton}`}
                          disabled={actionLoading}
                        >
                          <FaPlay size={12} />
                          Iniciar
                        </button>
                      )}
                      {canSubmit(task) && (
                        <button
                          onClick={() => handleSubmitClick(task)}
                          className={`${styles.actionButton} ${styles.submitButton}`}
                          disabled={actionLoading}
                        >
                          <FaPaperPlane size={12} />
                          Enviar
                        </button>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {pagination && pagination.totalPages > 1 && (
              <div className={styles.pagination}>
                <div className={styles.paginationInfo}>
                  Mostrando {tasks.length} de {pagination.total} tarefas
                </div>
                <div className={styles.paginationControls}>
                  <button
                    onClick={() => setPage(pagination.page - 1)}
                    disabled={pagination.page === 1}
                    className={styles.paginationButton}
                  >
                    <FaChevronLeft size={12} />
                    Anterior
                  </button>
                  <span className={styles.pageInfo}>
                    Página {pagination.page} de {pagination.totalPages}
                  </span>
                  <button
                    onClick={() => setPage(pagination.page + 1)}
                    disabled={pagination.page === pagination.totalPages}
                    className={styles.paginationButton}
                  >
                    Próxima
                    <FaChevronRight size={12} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Submit Modal */}
      <Modal isOpen={submitModalOpen} onClose={() => setSubmitModalOpen(false)} size="md">
        <div className={styles.modalContent}>
          <h3 className={styles.modalTitle}>Enviar para Revisão</h3>
          <p className={styles.modalText}>
            Enviar a tarefa <strong>{taskToSubmit?.title}</strong> para revisão do administrador?
          </p>
          <textarea
            className={styles.modalTextarea}
            placeholder="Comentário (opcional)"
            value={submitComment}
            onChange={(e) => setSubmitComment(e.target.value)}
          />
          <div className={styles.modalActions}>
            <button
              className={styles.modalButtonCancel}
              onClick={() => setSubmitModalOpen(false)}
            >
              Cancelar
            </button>
            <button
              className={styles.modalButtonConfirm}
              onClick={handleSubmitConfirm}
              disabled={actionLoading}
            >
              <FaPaperPlane size={14} />
              {actionLoading ? 'Enviando...' : 'Enviar'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Error Modal */}
      <Modal isOpen={errorModalOpen} onClose={() => setErrorModalOpen(false)} size="sm">
        <div className={styles.modalContent}>
          <div className={styles.errorModalIcon}>
            <FaExclamationTriangle size={28} />
          </div>
          <h3 className={styles.errorModalTitle}>Erro</h3>
          <p className={styles.errorModalText}>{errorMessage}</p>
          <button
            className={styles.errorModalButton}
            onClick={() => setErrorModalOpen(false)}
          >
            Fechar
          </button>
        </div>
      </Modal>

      {/* Task Details Modal */}
      <TaskDetailsModal
        isOpen={detailsModalOpen}
        onClose={() => setDetailsModalOpen(false)}
        taskId={selectedTask?.uuid ?? null}
        onStart={handleStartTask}
        onSubmit={handleSubmitClick}
        actionLoading={actionLoading}
      />
    </div>
  );
};

export default ReceivedTasksTable;
