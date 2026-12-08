import { useState, useEffect } from 'react';
import { css } from '@emotion/css';
import { motion } from 'framer-motion';
import {
  FaTasks,
  FaAlignLeft,
  FaFlag,
  FaCalendarAlt,
  FaSave,
  FaExclamationTriangle,
  FaCheckCircle,
  FaUserPlus,
} from 'react-icons/fa';
import { Modal } from '../../../shared/components/modal';
import { backofficeUsersService, type BackofficeUserAdmin } from '../../../api/services/backoffice-users.service';
import type { TaskPriority, CreateTaskRequest } from '../../../api/services/tasks.service';

const styles = {
  form: css`
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  `,

  description: css`
    color: var(--neutral-500);
    font-size: 0.9rem;
    line-height: 1.6;
    margin: 0;
  `,

  field: css`
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  `,

  label: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--neutral-600);

    svg {
      color: var(--neutral-400);
    }
  `,

  input: css`
    padding: 0.75rem 1rem;
    border: 1px solid var(--neutral-200);
    border-radius: 8px;
    font-size: 0.95rem;
    color: var(--neutral-800);
    transition: all 0.2s ease;
    max-width: 500px;

    &:focus {
      outline: none;
      border-color: var(--primary-400);
      box-shadow: 0 0 0 3px var(--primary-100);
    }

    &::placeholder {
      color: var(--neutral-400);
    }
  `,

  textarea: css`
    padding: 0.75rem 1rem;
    border: 1px solid var(--neutral-200);
    border-radius: 8px;
    font-size: 0.95rem;
    color: var(--neutral-800);
    transition: all 0.2s ease;
    max-width: 500px;
    min-height: 120px;
    resize: vertical;
    font-family: inherit;

    &:focus {
      outline: none;
      border-color: var(--primary-400);
      box-shadow: 0 0 0 3px var(--primary-100);
    }

    &::placeholder {
      color: var(--neutral-400);
    }
  `,

  select: css`
    padding: 0.75rem 1rem;
    border: 1px solid var(--neutral-200);
    border-radius: 8px;
    font-size: 0.95rem;
    color: var(--neutral-800);
    transition: all 0.2s ease;
    max-width: 500px;
    background: white;
    cursor: pointer;

    &:focus {
      outline: none;
      border-color: var(--primary-400);
      box-shadow: 0 0 0 3px var(--primary-100);
    }
  `,

  inputError: css`
    border-color: #ef4444;

    &:focus {
      border-color: #ef4444;
      box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
    }
  `,

  errorText: css`
    font-size: 0.8rem;
    color: #ef4444;
  `,

  row: css`
    display: flex;
    gap: 1.5rem;
    flex-wrap: wrap;

    @media (max-width: 768px) {
      flex-direction: column;
    }
  `,

  halfField: css`
    flex: 1;
    min-width: 200px;
  `,

  checkboxWrapper: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-top: 0.5rem;
  `,

  checkbox: css`
    width: 16px;
    height: 16px;
    cursor: pointer;
    accent-color: var(--primary-500);
  `,

  checkboxLabel: css`
    font-size: 0.875rem;
    color: var(--neutral-600);
    cursor: pointer;
  `,

  actions: css`
    display: flex;
    gap: 1rem;
    padding-top: 1rem;
    border-top: 1px solid var(--neutral-100);

    @media (max-width: 480px) {
      flex-direction: column;

      > button {
        justify-content: center;
        width: 100%;
      }
    }
  `,

  cancelButton: css`
    padding: 0.75rem 1.5rem;
    border-radius: 8px;
    font-weight: 500;
    font-size: 0.9rem;
    cursor: pointer;
    background: white;
    color: var(--neutral-600);
    border: 1px solid var(--neutral-200);
    transition: all 0.2s ease;

    &:hover {
      background: var(--neutral-50);
    }
  `,

  saveButton: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.5rem;
    border-radius: 8px;
    font-weight: 500;
    font-size: 0.9rem;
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

  /* Modal Styles */
  modalContent: css`
    padding: 1.5rem;
    text-align: center;
  `,

  modalIcon: css`
    display: flex;
    justify-content: center;
    align-items: center;
    width: 64px;
    height: 64px;
    margin: 0 auto 1rem;
    border-radius: 50%;
  `,

  modalIconSuccess: css`
    background: linear-gradient(135deg, var(--primary-400) 0%, var(--primary-600) 100%);
    color: white;
  `,

  modalIconError: css`
    background: linear-gradient(135deg, #f87171 0%, #ef4444 100%);
    color: white;
  `,

  modalTitle: css`
    font-size: 1.25rem;
    font-weight: 600;
    color: var(--neutral-800);
    margin: 0 0 0.5rem 0;
  `,

  modalText: css`
    color: var(--neutral-600);
    font-size: 0.95rem;
    margin: 0 0 1.5rem 0;
    line-height: 1.5;
  `,

  modalActions: css`
    display: flex;
    justify-content: center;
    gap: 0.75rem;
  `,

  modalButtonPrimary: css`
    padding: 0.75rem 1.5rem;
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
  `,
};

interface FormData {
  title: string;
  description: string;
  priority: TaskPriority;
  assignedToId: string;
  dueDate: string;
}

interface FormErrors {
  title?: string;
}

interface TaskCreationFormProps {
  onSubmit: (data: CreateTaskRequest) => Promise<void>;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export function TaskCreationForm({
  onSubmit,
  onCancel,
  isSubmitting = false,
}: TaskCreationFormProps) {
  const [formData, setFormData] = useState<FormData>({
    title: '',
    description: '',
    priority: 'medium',
    assignedToId: '',
    dueDate: '',
  });
  const [noDueDate, setNoDueDate] = useState(true);
  const [errors, setErrors] = useState<FormErrors>({});
  const [successModal, setSuccessModal] = useState(false);
  const [errorModal, setErrorModal] = useState<{ open: boolean; message: string }>({
    open: false,
    message: '',
  });
  const [users, setUsers] = useState<BackofficeUserAdmin[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await backofficeUsersService.list({ isActive: true, limit: 100 });
        setUsers(response.users || []);
      } catch (err) {
        console.error('Failed to fetch users:', err);
        setUsers([]);
      } finally {
        setLoadingUsers(false);
      }
    };
    fetchUsers();
  }, []);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'O título é obrigatório';
    } else if (formData.title.trim().length < 3) {
      newErrors.title = 'O título deve ter pelo menos 3 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      const request: CreateTaskRequest = {
        title: formData.title.trim(),
        description: formData.description.trim() || undefined,
        priority: formData.priority,
        assignedToId: formData.assignedToId ? parseInt(formData.assignedToId, 10) : undefined,
        dueDate: noDueDate ? undefined : formData.dueDate ? formData.dueDate + 'T00:00:00.000Z' : undefined,
      };

      await onSubmit(request);
      setSuccessModal(true);
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        'Ocorreu um erro ao criar a tarefa';
      setErrorModal({ open: true, message });
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error when user types
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleNoDueDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    setNoDueDate(checked);
    if (checked) {
      setFormData((prev) => ({ ...prev, dueDate: '' }));
    }
  };

  return (
    <>
      <form className={styles.form} onSubmit={handleSubmit}>
        <p className={styles.description}>
          Preencha as informações abaixo para criar uma nova tarefa.
        </p>

        {/* Title */}
        <div className={styles.field}>
          <label className={styles.label}>
            <FaTasks size={14} />
            Título *
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Ex: Revisar documentação do projeto"
            className={`${styles.input} ${errors.title ? styles.inputError : ''}`}
          />
          {errors.title && <span className={styles.errorText}>{errors.title}</span>}
        </div>

        {/* Description */}
        <div className={styles.field}>
          <label className={styles.label}>
            <FaAlignLeft size={14} />
            Descrição
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Descreva os detalhes da tarefa..."
            className={styles.textarea}
          />
        </div>

        {/* Priority and Due Date */}
        <div className={styles.row}>
          <div className={`${styles.field} ${styles.halfField}`}>
            <label className={styles.label}>
              <FaFlag size={14} />
              Prioridade
            </label>
            <select
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              className={styles.select}
            >
              <option value="low">Baixa</option>
              <option value="medium">Média</option>
              <option value="high">Alta</option>
              <option value="urgent">Urgente</option>
            </select>
          </div>

          <div className={`${styles.field} ${styles.halfField}`}>
            <label className={styles.label}>
              <FaCalendarAlt size={14} />
              Data de Entrega
            </label>
            <input
              type="date"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleChange}
              className={styles.input}
              disabled={noDueDate}
            />
            <div className={styles.checkboxWrapper}>
              <input
                type="checkbox"
                id="noDueDate"
                checked={noDueDate}
                onChange={handleNoDueDateChange}
                className={styles.checkbox}
              />
              <label htmlFor="noDueDate" className={styles.checkboxLabel}>
                Sem prazo definido
              </label>
            </div>
          </div>
        </div>

        {/* Assigned To */}
        <div className={styles.field}>
          <label className={styles.label}>
            <FaUserPlus size={14} />
            Atribuir para
          </label>
          <select
            name="assignedToId"
            value={formData.assignedToId}
            onChange={handleChange}
            className={styles.select}
            disabled={loadingUsers}
          >
            <option value="">{loadingUsers ? 'Carregando...' : 'Não atribuído'}</option>
            {users?.map((user) => (
              <option key={user.id} value={user.id}>
                {user.email} ({user.role})
              </option>
            ))}
          </select>
        </div>

        {/* Actions */}
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancelar
          </button>
          <motion.button
            type="submit"
            className={styles.saveButton}
            disabled={isSubmitting}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <FaSave size={14} />
            {isSubmitting ? 'Criando...' : 'Criar Tarefa'}
          </motion.button>
        </div>
      </form>

      {/* Success Modal */}
      <Modal isOpen={successModal} onClose={() => setSuccessModal(false)}>
        <div className={styles.modalContent}>
          <div className={`${styles.modalIcon} ${styles.modalIconSuccess}`}>
            <FaCheckCircle size={28} />
          </div>
          <h3 className={styles.modalTitle}>Tarefa Criada!</h3>
          <p className={styles.modalText}>A tarefa foi criada com sucesso.</p>
          <div className={styles.modalActions}>
            <button
              className={styles.modalButtonPrimary}
              onClick={() => {
                setSuccessModal(false);
                onCancel(); // Navigate back
              }}
            >
              Voltar às Tarefas
            </button>
          </div>
        </div>
      </Modal>

      {/* Error Modal */}
      <Modal isOpen={errorModal.open} onClose={() => setErrorModal({ open: false, message: '' })}>
        <div className={styles.modalContent}>
          <div className={`${styles.modalIcon} ${styles.modalIconError}`}>
            <FaExclamationTriangle size={28} />
          </div>
          <h3 className={styles.modalTitle}>Erro ao Criar</h3>
          <p className={styles.modalText}>{errorModal.message}</p>
          <div className={styles.modalActions}>
            <button
              className={styles.modalButtonPrimary}
              onClick={() => setErrorModal({ open: false, message: '' })}
            >
              Fechar
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
