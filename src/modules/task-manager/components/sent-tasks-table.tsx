import { useState } from 'react';
import type { FunctionComponent } from 'react';
import { css } from '@emotion/css';
import { motion } from 'framer-motion';

/* Icons */
import {
  FaEye,
  FaCheck,
  FaUndo,
  FaTrash,
  FaPencilAlt,
  FaChevronLeft,
  FaChevronRight,
  FaExclamationTriangle,
  FaPlus,
} from 'react-icons/fa';

/* Components */
import { Modal } from '../../../shared/components/modal';
import { TaskDetailsModal } from './task-details-modal';

/* Hooks */
import { useTasks, useTaskActions, useDeleteTask } from '../hooks/task-manager.hooks';

/* Types */
import type { Task, TaskStatus, TaskPriority } from '../../../api/services/tasks.service';

interface SentTasksTableProps {
  onEditTask?: (taskId: string) => void;
  onCreateTask?: () => void;
  createdById?: number;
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

  headerActions: css`
    display: flex;
    gap: 1rem;
    align-items: center;
    flex-wrap: wrap;
    min-width: 0;

    @media (max-width: 768px) {
      flex-direction: column;
      align-items: stretch;

      > button, > div { width: 100%; }
    }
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

  createButton: css`
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0.625rem 1rem;
    border-radius: 8px;
    font-weight: 500;
    font-size: 0.875rem;
    cursor: pointer;
    background: var(--primary-500);
    color: white;
    border: none;
    transition: all 0.2s ease;
    min-width: 0;

    &:hover {
      background: var(--primary-600);
    }

    @media (max-width: 768px) {
      width: 100%;
      justify-content: center;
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

  assignee: css`
    font-size: 0.85rem;
    color: var(--neutral-600);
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

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `,

  viewButton: css`
    background: var(--primary-100);
    color: var(--primary-600);

    &:hover:not(:disabled) {
      background: var(--primary-200);
    }
  `,

  editButton: css`
    background: #fef3c7;
    color: #d97706;

    &:hover:not(:disabled) {
      background: #fde68a;
    }
  `,

  approveButton: css`
    background: #dcfce7;
    color: #16a34a;

    &:hover:not(:disabled) {
      background: #bbf7d0;
    }
  `,

  returnButton: css`
    background: #fed7aa;
    color: #ea580c;

    &:hover:not(:disabled) {
      background: #fdba74;
    }
  `,

  deleteButton: css`
    background: #fee2e2;
    color: #dc2626;

    &:hover:not(:disabled) {
      background: #fecaca;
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

  modalWarning: css`
    color: #dc2626;
    font-size: 0.85rem;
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

  modalButtonApprove: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.25rem;
    border-radius: 8px;
    font-weight: 500;
    font-size: 0.875rem;
    cursor: pointer;
    background: #16a34a;
    color: white;
    border: none;
    transition: all 0.2s ease;

    &:hover:not(:disabled) {
      background: #15803d;
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `,

  modalButtonReturn: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.25rem;
    border-radius: 8px;
    font-weight: 500;
    font-size: 0.875rem;
    cursor: pointer;
    background: #ea580c;
    color: white;
    border: none;
    transition: all 0.2s ease;

    &:hover:not(:disabled) {
      background: #c2410c;
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `,

  modalButtonDelete: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.25rem;
    border-radius: 8px;
    font-weight: 500;
    font-size: 0.875rem;
    cursor: pointer;
    background: #dc2626;
    color: white;
    border: none;
    transition: all 0.2s ease;

    &:hover:not(:disabled) {
      background: #b91c1c;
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

export const SentTasksTable: FunctionComponent<SentTasksTableProps> = ({
  onEditTask,
  onCreateTask,
  createdById,
}) => {
  const { tasks, pagination, loading, error, filters, setFilters, setPage, refresh } = useTasks(
    createdById ? { createdById } : undefined
  );
  const { approveTask, returnTask, loading: actionLoading } = useTaskActions();
  const { deleteTask, loading: deleteLoading } = useDeleteTask();

  // Modal states
  const [approveModalOpen, setApproveModalOpen] = useState(false);
  const [returnModalOpen, setReturnModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [actionComment, setActionComment] = useState('');
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [taskToView, setTaskToView] = useState<Task | null>(null);

  const handleViewDetails = (task: Task) => {
    setTaskToView(task);
    setDetailsModalOpen(true);
  };

  const handleApproveClick = (task: Task) => {
    setSelectedTask(task);
    setActionComment('');
    setApproveModalOpen(true);
  };

  const handleReturnClick = (task: Task) => {
    setSelectedTask(task);
    setActionComment('');
    setReturnModalOpen(true);
  };

  const handleDeleteClick = (task: Task) => {
    setSelectedTask(task);
    setDeleteModalOpen(true);
  };

  const handleApproveConfirm = async () => {
    if (!selectedTask) return;

    try {
      await approveTask(selectedTask.uuid, actionComment || undefined);
      setApproveModalOpen(false);
      setSelectedTask(null);
      refresh();
    } catch (err) {
      setApproveModalOpen(false);
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao aprovar tarefa');
      setErrorModalOpen(true);
    }
  };

  const handleReturnConfirm = async () => {
    if (!selectedTask || !actionComment.trim()) return;

    try {
      await returnTask(selectedTask.uuid, actionComment);
      setReturnModalOpen(false);
      setSelectedTask(null);
      refresh();
    } catch (err) {
      setReturnModalOpen(false);
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao devolver tarefa');
      setErrorModalOpen(true);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedTask) return;

    try {
      await deleteTask(selectedTask.uuid);
      setDeleteModalOpen(false);
      setSelectedTask(null);
      refresh();
    } catch (err) {
      setDeleteModalOpen(false);
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao excluir tarefa');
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

  const canApprove = (task: Task) => task.status === 'under_review';
  const canReturn = (task: Task) => task.status === 'under_review';
  const canEdit = (task: Task) => task.status === 'pending';
  const canDelete = (task: Task) => task.status === 'pending' || task.status === 'completed';

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <h2 className={styles.title}>Tarefas Enviadas</h2>
        <div className={styles.headerActions}>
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
          <button className={styles.createButton} onClick={onCreateTask}>
            <FaPlus size={12} />
            Nova Tarefa
          </button>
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
                    <th className={styles.hideTablet}>Atribuído a</th>
                    <th>Status</th>
                    <th className={styles.hideTablet}>Prioridade</th>
                    <th className={styles.hideTablet}>Prazo</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((task) => (
                    <motion.tr
                      key={task.uuid}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <td className={styles.taskTitle}>{task.title}</td>
                      <td className={`${styles.assignee} ${styles.hideTablet}`}>
                        {task.assignedTo?.email || 'Não atribuído'}
                      </td>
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
                          {canEdit(task) && (
                            <button
                              onClick={() => onEditTask?.(task.uuid)}
                              className={`${styles.actionButton} ${styles.editButton}`}
                              title="Editar"
                            >
                              <FaPencilAlt size={12} />
                            </button>
                          )}
                          {canApprove(task) && (
                            <button
                              onClick={() => handleApproveClick(task)}
                              className={`${styles.actionButton} ${styles.approveButton}`}
                              title="Aprovar"
                              disabled={actionLoading}
                            >
                              <FaCheck size={12} />
                            </button>
                          )}
                          {canReturn(task) && (
                            <button
                              onClick={() => handleReturnClick(task)}
                              className={`${styles.actionButton} ${styles.returnButton}`}
                              title="Devolver"
                              disabled={actionLoading}
                            >
                              <FaUndo size={12} />
                            </button>
                          )}
                          {canDelete(task) && (
                            <button
                              onClick={() => handleDeleteClick(task)}
                              className={`${styles.actionButton} ${styles.deleteButton}`}
                              title="Excluir"
                              disabled={deleteLoading}
                            >
                              <FaTrash size={12} />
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
                    key={task.uuid}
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
                      <span>Atribuído a: {task.assignedTo?.email || 'Não atribuído'}</span>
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
                      {canEdit(task) && (
                        <button
                          onClick={() => onEditTask?.(task.uuid)}
                          className={`${styles.actionButton} ${styles.editButton}`}
                        >
                          <FaPencilAlt size={12} />
                          Editar
                        </button>
                      )}
                      {canApprove(task) && (
                        <button
                          onClick={() => handleApproveClick(task)}
                          className={`${styles.actionButton} ${styles.approveButton}`}
                          disabled={actionLoading}
                        >
                          <FaCheck size={12} />
                          Aprovar
                        </button>
                      )}
                      {canReturn(task) && (
                        <button
                          onClick={() => handleReturnClick(task)}
                          className={`${styles.actionButton} ${styles.returnButton}`}
                          disabled={actionLoading}
                        >
                          <FaUndo size={12} />
                          Devolver
                        </button>
                      )}
                      {canDelete(task) && (
                        <button
                          onClick={() => handleDeleteClick(task)}
                          className={`${styles.actionButton} ${styles.deleteButton}`}
                          disabled={deleteLoading}
                        >
                          <FaTrash size={12} />
                          Excluir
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

      {/* Approve Modal */}
      <Modal isOpen={approveModalOpen} onClose={() => setApproveModalOpen(false)} size="md">
        <div className={styles.modalContent}>
          <h3 className={styles.modalTitle}>Aprovar Tarefa</h3>
          <p className={styles.modalText}>
            Aprovar a tarefa <strong>{selectedTask?.title}</strong>?
          </p>
          <textarea
            className={styles.modalTextarea}
            placeholder="Comentário (opcional)"
            value={actionComment}
            onChange={(e) => setActionComment(e.target.value)}
          />
          <div className={styles.modalActions}>
            <button
              className={styles.modalButtonCancel}
              onClick={() => setApproveModalOpen(false)}
            >
              Cancelar
            </button>
            <button
              className={styles.modalButtonApprove}
              onClick={handleApproveConfirm}
              disabled={actionLoading}
            >
              <FaCheck size={14} />
              {actionLoading ? 'Aprovando...' : 'Aprovar'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Return Modal */}
      <Modal isOpen={returnModalOpen} onClose={() => setReturnModalOpen(false)} size="md">
        <div className={styles.modalContent}>
          <h3 className={styles.modalTitle}>Devolver Tarefa</h3>
          <p className={styles.modalText}>
            Devolver a tarefa <strong>{selectedTask?.title}</strong> para correções?
          </p>
          <textarea
            className={styles.modalTextarea}
            placeholder="Motivo da devolução (obrigatório)"
            value={actionComment}
            onChange={(e) => setActionComment(e.target.value)}
            required
          />
          <div className={styles.modalActions}>
            <button
              className={styles.modalButtonCancel}
              onClick={() => setReturnModalOpen(false)}
            >
              Cancelar
            </button>
            <button
              className={styles.modalButtonReturn}
              onClick={handleReturnConfirm}
              disabled={actionLoading || !actionComment.trim()}
            >
              <FaUndo size={14} />
              {actionLoading ? 'Devolvendo...' : 'Devolver'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Modal */}
      <Modal isOpen={deleteModalOpen} onClose={() => setDeleteModalOpen(false)} size="sm">
        <div className={styles.modalContent}>
          <h3 className={styles.modalTitle}>Excluir Tarefa</h3>
          <p className={styles.modalText}>
            Tem certeza que deseja excluir a tarefa <strong>{selectedTask?.title}</strong>?
            <br />
            <span className={styles.modalWarning}>Esta ação não pode ser desfeita.</span>
          </p>
          <div className={styles.modalActions}>
            <button
              className={styles.modalButtonCancel}
              onClick={() => setDeleteModalOpen(false)}
            >
              Cancelar
            </button>
            <button
              className={styles.modalButtonDelete}
              onClick={handleDeleteConfirm}
              disabled={deleteLoading}
            >
              <FaTrash size={14} />
              {deleteLoading ? 'Excluindo...' : 'Excluir'}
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
        taskId={taskToView?.uuid ?? null}
        actionLoading={actionLoading}
      />
    </div>
  );
};

export default SentTasksTable;
