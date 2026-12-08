import { useState, useEffect } from 'react';
import type { FunctionComponent } from 'react';
import { css } from '@emotion/css';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

/* Icons */
import { FaSave, FaTimes, FaEye, FaEyeSlash } from 'react-icons/fa';

/* Components */
import { Modal } from '../../../shared/components/modal';

/* Types */
import type { UserRole, BackofficeUserAdmin } from '../../../api/services/backoffice-users.service';

const styles = {
  container: css`
    max-width: 600px;
  `,

  title: css`
    font-size: 1.5rem;
    font-weight: 600;
    color: var(--neutral-800);
    margin: 0 0 1.5rem 0;

    @media (max-width: 640px) {
      font-size: 1.25rem;
    }
  `,

  form: css`
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    background: white;
    padding: 1.5rem;
    border-radius: 12px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);

    @media (max-width: 640px) {
      padding: 1.25rem;
    }
  `,

  fieldGroup: css`
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  `,

  label: css`
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--neutral-700);
  `,

  required: css`
    color: #dc2626;
    margin-left: 0.25rem;
  `,

  input: css`
    padding: 0.75rem;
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

    &:disabled {
      background: var(--neutral-100);
      cursor: not-allowed;
    }
  `,

  passwordContainer: css`
    position: relative;
  `,

  passwordToggle: css`
    position: absolute;
    right: 0.75rem;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    color: var(--neutral-500);
    cursor: pointer;
    padding: 0.25rem;

    &:hover {
      color: var(--neutral-700);
    }
  `,

  select: css`
    padding: 0.75rem;
    border: 1px solid var(--neutral-300);
    border-radius: 8px;
    font-size: 0.875rem;
    background: white;
    cursor: pointer;
    transition: all 0.2s ease;

    &:focus {
      outline: none;
      border-color: var(--primary-400);
      box-shadow: 0 0 0 3px var(--primary-100);
    }
  `,

  checkboxGroup: css`
    display: flex;
    align-items: center;
    gap: 0.75rem;
  `,

  checkbox: css`
    width: 18px;
    height: 18px;
    accent-color: var(--primary-500);
    cursor: pointer;
  `,

  checkboxLabel: css`
    font-size: 0.875rem;
    color: var(--neutral-700);
    cursor: pointer;
  `,

  actions: css`
    display: flex;
    gap: 0.75rem;
    justify-content: flex-end;
    padding-top: 1rem;
    border-top: 1px solid var(--neutral-200);
    margin-top: 0.5rem;

    @media (max-width: 480px) {
      flex-direction: column;
      align-items: stretch;

      > button {
        justify-content: center;
      }
    }
  `,

  button: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.25rem;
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

  saveButton: css`
    background: var(--primary-500);
    border: none;
    color: white;

    &:hover:not(:disabled) {
      background: var(--primary-600);
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `,

  hint: css`
    font-size: 0.75rem;
    color: var(--neutral-500);
    margin-top: 0.25rem;
  `,

  errorText: css`
    font-size: 0.75rem;
    color: #dc2626;
    margin-top: 0.25rem;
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
    border: none;
  `,
};

interface BackofficeUserFormProps {
  user?: BackofficeUserAdmin;
  onSubmit: (data: {
    email: string;
    password?: string;
    role: UserRole;
    isActive: boolean;
  }) => Promise<void>;
  isLoading?: boolean;
  isEdit?: boolean;
  extraContent?: React.ReactNode;
}

export const BackofficeUserForm: FunctionComponent<BackofficeUserFormProps> = ({
  user,
  onSubmit,
  isLoading = false,
  isEdit = false,
  extraContent,
}) => {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserRole>('worker');
  const [isActive, setIsActive] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (user) {
      setEmail(user.email);
      setRole(user.role);
      setIsActive(user.isActive);
    }
  }, [user]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!email.trim()) {
      newErrors.email = 'Email é obrigatório';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Email inválido';
    }

    if (!isEdit && !password) {
      newErrors.password = 'Senha é obrigatória';
    } else if (password && password.length < 6) {
      newErrors.password = 'Senha deve ter no mínimo 6 caracteres';
    }

    if (password && password !== confirmPassword) {
      newErrors.confirmPassword = 'As senhas não coincidem';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    try {
      await onSubmit({
        email: email.trim(),
        password: password || undefined,
        role,
        isActive,
      });
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao salvar usuário');
      setErrorModalOpen(true);
    }
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>{isEdit ? 'Editar Usuário' : 'Novo Usuário'}</h2>

      <form className={styles.form} onSubmit={handleSubmit}>
        {/* Email */}
        <div className={styles.fieldGroup}>
          <label className={styles.label}>
            Email
            <span className={styles.required}>*</span>
          </label>
          <input
            type="email"
            className={styles.input}
            placeholder="usuario@exemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
          />
          {errors.email && <span className={styles.errorText}>{errors.email}</span>}
        </div>

        {/* Password */}
        <div className={styles.fieldGroup}>
          <label className={styles.label}>
            Senha
            {!isEdit && <span className={styles.required}>*</span>}
          </label>
          <div className={styles.passwordContainer}>
            <input
              type={showPassword ? 'text' : 'password'}
              className={styles.input}
              style={{ paddingRight: '2.5rem', width: '100%' }}
              placeholder={isEdit ? 'Deixe em branco para manter a atual' : 'Digite a senha'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
            />
            <button
              type="button"
              className={styles.passwordToggle}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
            </button>
          </div>
          {errors.password && <span className={styles.errorText}>{errors.password}</span>}
          {isEdit && <span className={styles.hint}>Deixe em branco para manter a senha atual</span>}
        </div>

        {/* Confirm Password */}
        {(password || !isEdit) && (
          <div className={styles.fieldGroup}>
            <label className={styles.label}>
              Confirmar Senha
              {!isEdit && <span className={styles.required}>*</span>}
            </label>
            <div className={styles.passwordContainer}>
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                className={styles.input}
                style={{ paddingRight: '2.5rem', width: '100%' }}
                placeholder="Confirme a senha"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={isLoading}
              />
              <button
                type="button"
                className={styles.passwordToggle}
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
              </button>
            </div>
            {errors.confirmPassword && (
              <span className={styles.errorText}>{errors.confirmPassword}</span>
            )}
          </div>
        )}

        {/* Role */}
        <div className={styles.fieldGroup}>
          <label className={styles.label}>
            Cargo
            <span className={styles.required}>*</span>
          </label>
          <select
            className={styles.select}
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            disabled={isLoading}
          >
            <option value="worker">Worker</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        {/* Active Status */}
        <div className={styles.fieldGroup}>
          <div className={styles.checkboxGroup}>
            <input
              type="checkbox"
              id="isActive"
              className={styles.checkbox}
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              disabled={isLoading}
            />
            <label htmlFor="isActive" className={styles.checkboxLabel}>
              Usuário ativo
            </label>
          </div>
        </div>

        {/* Extra Content */}
        {extraContent}

        {/* Actions */}
        <div className={styles.actions}>
          <motion.button
            type="button"
            className={`${styles.button} ${styles.cancelButton}`}
            onClick={() => navigate('/backoffice-users')}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={isLoading}
          >
            <FaTimes size={14} />
            Cancelar
          </motion.button>
          <motion.button
            type="submit"
            className={`${styles.button} ${styles.saveButton}`}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={isLoading}
          >
            <FaSave size={14} />
            {isLoading ? 'Salvando...' : 'Salvar'}
          </motion.button>
        </div>
      </form>

      {/* Error Modal */}
      <Modal isOpen={errorModalOpen} onClose={() => setErrorModalOpen(false)}>
        <div className={styles.modalContent}>
          <h3 className={styles.modalTitle}>Erro</h3>
          <p className={styles.modalDescription}>{errorMessage}</p>
          <div className={styles.modalButtons}>
            <button
              className={`${styles.modalButton} ${styles.cancelButton}`}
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

export default BackofficeUserForm;
