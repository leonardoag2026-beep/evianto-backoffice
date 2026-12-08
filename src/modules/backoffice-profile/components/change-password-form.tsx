import { useState } from 'react';
import type { FunctionComponent } from 'react';
import { css } from '@emotion/css';
import { motion } from 'framer-motion';
import { FaLock, FaEye, FaEyeSlash, FaSave } from 'react-icons/fa';
import { Modal } from '../../../shared/components/modal';
import { useChangePassword } from '../hooks/backoffice-profile.hooks';

const styles = {
  card: css`
    background: white;
    border-radius: 12px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    overflow: hidden;
  `,

  header: css`
    padding: 1.25rem 1.5rem;
    border-bottom: 1px solid var(--neutral-200);
    display: flex;
    align-items: center;
    gap: 0.75rem;
  `,

  headerIcon: css`
    width: 40px;
    height: 40px;
    border-radius: 10px;
    background: var(--primary-100);
    color: var(--primary-600);
    display: flex;
    align-items: center;
    justify-content: center;
  `,

  headerTitle: css`
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--neutral-800);
    margin: 0;
  `,

  content: css`
    padding: 1.5rem;
  `,

  form: css`
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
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

  inputContainer: css`
    position: relative;
  `,

  input: css`
    width: 100%;
    padding: 0.75rem;
    padding-right: 2.5rem;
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

  toggleButton: css`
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

  errorText: css`
    font-size: 0.75rem;
    color: #dc2626;
    margin-top: 0.25rem;
  `,

  hint: css`
    font-size: 0.75rem;
    color: var(--neutral-500);
    margin-top: 0.25rem;
  `,

  actions: css`
    display: flex;
    justify-content: flex-end;
    padding-top: 0.5rem;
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

  /* Modal Styles */
  centeredModal: css`
    text-align: center;
  `,

  modalContent: css`
    padding: 1.5rem;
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
    justify-content: center;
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

  cancelButton: css`
    background: var(--neutral-100);
    border: 1px solid var(--neutral-300);
    color: var(--neutral-700);

    &:hover {
      background: var(--neutral-200);
    }
  `,

  successIcon: css`
    display: flex;
    justify-content: center;
    margin-bottom: 1rem;
    color: #16a34a;
  `,
};

export const ChangePasswordForm: FunctionComponent = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const changePasswordMutation = useChangePassword();

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!currentPassword) {
      newErrors.currentPassword = 'Senha atual é obrigatória';
    }

    if (!newPassword) {
      newErrors.newPassword = 'Nova senha é obrigatória';
    } else if (newPassword.length < 6) {
      newErrors.newPassword = 'Nova senha deve ter no mínimo 6 caracteres';
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Confirmação de senha é obrigatória';
    } else if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = 'As senhas não coincidem';
    }

    if (currentPassword && newPassword && currentPassword === newPassword) {
      newErrors.newPassword = 'A nova senha deve ser diferente da atual';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    try {
      await changePasswordMutation.mutateAsync({
        currentPassword,
        newPassword,
      });
      
      // Clear form
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setErrors({});
      
      // Show success modal
      setSuccessModalOpen(true);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Erro ao alterar senha. Verifique se a senha atual está correta.'
      );
      setErrorModalOpen(true);
    }
  };

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div className={styles.headerIcon}>
          <FaLock size={18} />
        </div>
        <h3 className={styles.headerTitle}>Alterar Senha</h3>
      </div>

      <div className={styles.content}>
        <form className={styles.form} onSubmit={handleSubmit}>
          {/* Current Password */}
          <div className={styles.fieldGroup}>
            <label className={styles.label}>
              Senha Atual
              <span className={styles.required}>*</span>
            </label>
            <div className={styles.inputContainer}>
              <input
                type={showCurrentPassword ? 'text' : 'password'}
                className={styles.input}
                placeholder="Digite sua senha atual"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                disabled={changePasswordMutation.isPending}
              />
              <button
                type="button"
                className={styles.toggleButton}
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
              >
                {showCurrentPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
              </button>
            </div>
            {errors.currentPassword && (
              <span className={styles.errorText}>{errors.currentPassword}</span>
            )}
          </div>

          {/* New Password */}
          <div className={styles.fieldGroup}>
            <label className={styles.label}>
              Nova Senha
              <span className={styles.required}>*</span>
            </label>
            <div className={styles.inputContainer}>
              <input
                type={showNewPassword ? 'text' : 'password'}
                className={styles.input}
                placeholder="Digite a nova senha"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                disabled={changePasswordMutation.isPending}
              />
              <button
                type="button"
                className={styles.toggleButton}
                onClick={() => setShowNewPassword(!showNewPassword)}
              >
                {showNewPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
              </button>
            </div>
            {errors.newPassword && (
              <span className={styles.errorText}>{errors.newPassword}</span>
            )}
            <span className={styles.hint}>Mínimo de 6 caracteres</span>
          </div>

          {/* Confirm Password */}
          <div className={styles.fieldGroup}>
            <label className={styles.label}>
              Confirmar Nova Senha
              <span className={styles.required}>*</span>
            </label>
            <div className={styles.inputContainer}>
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                className={styles.input}
                placeholder="Confirme a nova senha"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={changePasswordMutation.isPending}
              />
              <button
                type="button"
                className={styles.toggleButton}
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
              </button>
            </div>
            {errors.confirmPassword && (
              <span className={styles.errorText}>{errors.confirmPassword}</span>
            )}
          </div>

          {/* Submit Button */}
          <div className={styles.actions}>
            <motion.button
              type="submit"
              className={styles.button}
              disabled={changePasswordMutation.isPending}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <FaSave size={14} />
              {changePasswordMutation.isPending ? 'Salvando...' : 'Alterar Senha'}
            </motion.button>
          </div>
        </form>
      </div>

      {/* Success Modal */}
      <Modal 
        isOpen={successModalOpen} 
        onClose={() => setSuccessModalOpen(false)}
        className={styles.centeredModal}
        size="sm"
      >
        <div className={styles.modalContent}>
          <div className={styles.successIcon}>
            <FaLock size={40} />
          </div>
          <h3 className={styles.modalTitle}>Senha alterada com sucesso!</h3>
          <p className={styles.modalDescription}>
            Sua senha foi atualizada. Use a nova senha no próximo login.
          </p>
          <div className={styles.modalButtons}>
            <button
              className={`${styles.modalButton} ${styles.button}`}
              onClick={() => setSuccessModalOpen(false)}
            >
              Ok
            </button>
          </div>
        </div>
      </Modal>

      {/* Error Modal */}
      <Modal 
        isOpen={errorModalOpen} 
        onClose={() => setErrorModalOpen(false)}
        className={styles.centeredModal}
        size="sm"
      >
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

export default ChangePasswordForm;
