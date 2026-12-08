import { useState } from 'react';
import type { FunctionComponent } from 'react';
import { useNavigate } from 'react-router-dom';
import { css } from '@emotion/css';
import { useQuery } from '@tanstack/react-query';
import { BackofficeUserForm } from '../../../modules/backoffice-user-manager/components/backoffice-user-form';
import {
  useCreateBackofficeUser,
  useUnassignedMailboxes,
  EMAIL_KEYS,
} from '../../../modules/backoffice-user-manager/hooks/backoffice-user-manager.hooks';
import emailService from '../../../api/services/email.service';
import type { UserRole, CreateUserRequest } from '../../../api/services/backoffice-users.service';

const styles = {
  section: css`
    border-top: 1px solid var(--neutral-200);
    padding-top: 1.25rem;
    margin-top: 0.5rem;
  `,

  sectionTitle: css`
    font-size: 1rem;
    font-weight: 600;
    color: var(--neutral-800);
    margin: 0 0 1rem 0;
  `,

  options: css`
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    margin-bottom: 1rem;
  `,

  option: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.875rem;
    color: var(--neutral-700);
    cursor: pointer;
  `,

  optionInput: css`
    width: 18px;
    height: 18px;
    accent-color: var(--primary-500);
    cursor: pointer;
  `,

  fields: css`
    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding: 1rem;
    background: var(--neutral-50);
    border-radius: 8px;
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

    &:disabled {
      background: var(--neutral-100);
      cursor: not-allowed;
    }
  `,

  hint: css`
    font-size: 0.75rem;
    color: var(--neutral-500);
  `,

  errorText: css`
    font-size: 0.75rem;
    color: #dc2626;
  `,
};

type MailboxOption = 'none' | 'create' | 'link';

export const BackofficeUserCreate: FunctionComponent = () => {
  const navigate = useNavigate();
  const createUserMutation = useCreateBackofficeUser();

  const [mailboxOption, setMailboxOption] = useState<MailboxOption>('none');
  const [localPart, setLocalPart] = useState('');
  const [domain, setDomain] = useState('');
  const [mailboxName, setMailboxName] = useState('');
  const [selectedEmail, setSelectedEmail] = useState('');
  const [mailboxError, setMailboxError] = useState('');

  const { data: domains = [], isLoading: isLoadingDomains } = useQuery({
    queryKey: EMAIL_KEYS.domains(),
    queryFn: () => emailService.getDomains(),
  });

  const { data: unassignedMailboxes = [], isLoading: isLoadingUnassigned } = useUnassignedMailboxes();

  const validateMailbox = (): boolean => {
    setMailboxError('');

    if (mailboxOption === 'none') {
      return true;
    }

    if (mailboxOption === 'create') {
      if (!localPart.trim()) {
        setMailboxError('Informe o endereço da caixa de email');
        return false;
      }
      if (!domain) {
        setMailboxError('Selecione um domínio');
        return false;
      }
      return true;
    }

    if (mailboxOption === 'link') {
      if (!selectedEmail) {
        setMailboxError('Selecione uma caixa de email disponível');
        return false;
      }
      return true;
    }

    return true;
  };

  const handleSubmit = async (data: {
    email: string;
    password?: string;
    role: UserRole;
    isActive: boolean;
  }) => {
    if (!data.password) {
      throw new Error('Senha é obrigatória para criação de usuário');
    }

    if (!validateMailbox()) {
      throw new Error('Verifique as informações da caixa de email');
    }

    const payload: CreateUserRequest = {
      email: data.email,
      password: data.password,
      role: data.role,
      isActive: data.isActive,
    };

    if (mailboxOption === 'create') {
      payload.mailboxConfig = {
        create: {
          local_part: localPart.trim(),
          domain,
          name: mailboxName.trim() || localPart.trim(),
        },
      };
    } else if (mailboxOption === 'link') {
      payload.mailboxConfig = {
        link: { email: selectedEmail },
      };
    }

    await createUserMutation.mutateAsync(payload);

    navigate('/backoffice-users');
  };

  const renderMailboxFields = () => {
    if (mailboxOption === 'create') {
      return (
        <div className={styles.fields}>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>
              Endereço
              <span className={styles.required}>*</span>
            </label>
            <input
              type="text"
              className={styles.input}
              placeholder="ex: contato"
              value={localPart}
              onChange={(e) => setLocalPart(e.target.value)}
              disabled={createUserMutation.isPending}
            />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>
              Domínio
              <span className={styles.required}>*</span>
            </label>
            <select
              className={styles.select}
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              disabled={createUserMutation.isPending || isLoadingDomains || domains.length === 0}
            >
              <option value="">
                {isLoadingDomains ? 'Carregando...' : domains.length === 0 ? 'Nenhum domínio' : 'Selecione'}
              </option>
              {domains.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Nome de exibição</label>
            <input
              type="text"
              className={styles.input}
              placeholder="Nome de exibição da caixa"
              value={mailboxName}
              onChange={(e) => setMailboxName(e.target.value)}
              disabled={createUserMutation.isPending}
            />
          </div>
        </div>
      );
    }

    if (mailboxOption === 'link') {
      return (
        <div className={styles.fields}>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>
              Caixa de email disponível
              <span className={styles.required}>*</span>
            </label>
            <select
              className={styles.select}
              value={selectedEmail}
              onChange={(e) => setSelectedEmail(e.target.value)}
              disabled={createUserMutation.isPending || isLoadingUnassigned || unassignedMailboxes.length === 0}
            >
              <option value="">
                {isLoadingUnassigned
                  ? 'Carregando...'
                  : unassignedMailboxes.length === 0
                    ? 'Nenhuma caixa disponível'
                    : 'Selecione'}
              </option>
              {unassignedMailboxes.map((mailbox) => (
                <option key={mailbox.email} value={mailbox.email}>
                  {mailbox.email}
                </option>
              ))}
            </select>
          </div>
        </div>
      );
    }

    return null;
  };

  const mailboxSection = (
    <div className={styles.section}>
      <h3 className={styles.sectionTitle}>Vincular Caixa de Email</h3>
      <div className={styles.options}>
        <label className={styles.option}>
          <input
            type="radio"
            name="mailboxOption"
            className={styles.optionInput}
            value="none"
            checked={mailboxOption === 'none'}
            onChange={() => setMailboxOption('none')}
            disabled={createUserMutation.isPending}
          />
          Não vincular agora
        </label>
        <label className={styles.option}>
          <input
            type="radio"
            name="mailboxOption"
            className={styles.optionInput}
            value="create"
            checked={mailboxOption === 'create'}
            onChange={() => setMailboxOption('create')}
            disabled={createUserMutation.isPending}
          />
          Criar nova caixa
        </label>
        <label className={styles.option}>
          <input
            type="radio"
            name="mailboxOption"
            className={styles.optionInput}
            value="link"
            checked={mailboxOption === 'link'}
            onChange={() => setMailboxOption('link')}
            disabled={createUserMutation.isPending}
          />
          Vincular existente
        </label>
      </div>
      {renderMailboxFields()}
      {mailboxError && <span className={styles.errorText}>{mailboxError}</span>}
    </div>
  );

  return (
    <BackofficeUserForm
      onSubmit={handleSubmit}
      isLoading={createUserMutation.isPending}
      isEdit={false}
      extraContent={mailboxSection}
    />
  );
};

export default BackofficeUserCreate;
