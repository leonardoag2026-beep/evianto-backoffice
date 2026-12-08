import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { css, cx } from '@emotion/css';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  MdAdd,
  MdArrowBack,
  MdClose,
  MdDelete,
  MdInbox,
  MdMail,
  MdMarkEmailRead,
  MdMarkEmailUnread,
  MdRefresh,
  MdSearch,
  MdSend,
} from 'react-icons/md';

import emailService, {
  type EmailMessage,
  type SendEmailRequest,
} from '../../api/services/email.service';
import { useEmailsWithContent } from '../../modules/email-manager/hooks/use-emails-with-content';
import { Modal } from '../../shared/components/modal';

const bp = {
  tablet: '768px',
  small: '400px',
  xsmall: '320px',
};

const styles = {
  page: css`
    display: flex;
    flex-direction: column;
    height: calc(100vh - 7rem);
    gap: 1.25rem;
    min-width: 0;
    overflow-x: hidden;

    @media (max-width: ${bp.tablet}) {
      height: calc(100vh - 56px - 2rem);
      gap: 1rem;
    }

    @media (max-width: ${bp.small}) {
      gap: 0.75rem;
    }

    @media (max-width: ${bp.xsmall}) {
      gap: 0.5rem;
    }
  `,

  header: css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    flex-shrink: 0;
    background: white;
    padding: 1.25rem 1.5rem;
    border: 1px solid var(--neutral-100);
    border-radius: 1rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
    min-width: 0;

    @media (max-width: ${bp.tablet}) {
      padding: 1rem;
    }

    @media (max-width: ${bp.small}) {
      padding: 0.75rem;
      gap: 0.5rem;
    }

    @media (max-width: ${bp.xsmall}) {
      padding: 0.5rem;
      gap: 0.35rem;
    }
  `,

  headerInfo: css`
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    min-width: 0;
  `,

  headerTitle: css`
    font-size: 1.25rem;
    font-weight: 700;
    color: var(--neutral-800);
    margin: 0;
    display: flex;
    align-items: center;
    gap: 0.5rem;

    @media (max-width: ${bp.small}) {
      font-size: 1.1rem;
    }

    @media (max-width: ${bp.xsmall}) {
      font-size: 1rem;
      gap: 0.35rem;
    }
  `,

  headerSubtitle: css`
    font-size: 0.875rem;
    color: var(--neutral-500);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;

    @media (max-width: 600px) {
      white-space: normal;
      word-break: break-all;
    }
  `,

  composeButton: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.25rem;
    border: none;
    border-radius: 0.75rem;
    background: var(--primary-500);
    color: white;
    font-size: 0.9rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
    flex-shrink: 0;

    &:hover:not(:disabled) {
      background: var(--primary-600);
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    @media (max-width: ${bp.tablet}) {
      padding: 0.75rem;
    }

    @media (max-width: ${bp.small}) {
      padding: 0.625rem;
    }

    @media (max-width: ${bp.xsmall}) {
      padding: 0.5rem;
    }
  `,

  composeButtonText: css`
    @media (max-width: ${bp.small}) {
      display: none;
    }
  `,

  layout: css`
    display: flex;
    flex: 1;
    min-height: 0;
    min-width: 0;
    gap: 1.25rem;
    overflow: hidden;

    @media (max-width: ${bp.tablet}) {
      gap: 0;
    }
  `,

  listPanel: (hidden: boolean) => css`
    width: 40%;
    max-width: 420px;

    @media (max-width: ${bp.tablet}) {
      width: 100%;
      max-width: 100%;
      display: ${hidden ? 'none' : 'flex'};
      border-radius: 0;
      border: none;
      box-shadow: none;
    }

    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: white;
    border: 1px solid var(--neutral-100);
    border-radius: 1rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
    min-width: 0;
  `,

  detailPanel: (hidden: boolean) => css`
    flex: 1;
    min-width: 0;

    @media (max-width: ${bp.tablet}) {
      width: 100%;
      display: ${hidden ? 'none' : 'flex'};
      border-radius: 0;
      border: none;
      box-shadow: none;
    }

    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: white;
    border: 1px solid var(--neutral-100);
    border-radius: 1rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  `,

  panelHeader: css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 1rem 1.25rem;
    border-bottom: 1px solid var(--neutral-100);
    flex-shrink: 0;
    min-width: 0;

    @media (max-width: ${bp.tablet}) {
      padding: 0.875rem 1rem;
    }

    @media (max-width: ${bp.small}) {
      padding: 0.75rem;
      gap: 0.5rem;
    }

    @media (max-width: ${bp.xsmall}) {
      padding: 0.5rem;
      gap: 0.35rem;
    }
  `,

  panelTitle: css`
    font-size: 1rem;
    font-weight: 600;
    color: var(--neutral-800);
    margin: 0;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-width: 0;

    & > svg {
      flex-shrink: 0;
    }

    & > span {
      min-width: 0;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
  `,

  panelActions: css`
    display: flex;
    gap: 0.5rem;
    align-items: center;
  `,

  selectionCount: css`
    font-size: 0.8rem;
    color: var(--neutral-500);
  `,

  iconButton: css`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.35rem;
    padding: 0.5rem 0.75rem;
    border: 1px solid var(--neutral-200);
    border-radius: 0.5rem;
    background: white;
    color: var(--neutral-600);
    font-size: 0.8rem;
    cursor: pointer;
    transition: all 0.2s ease;
    flex-shrink: 0;

    &:hover:not(:disabled) {
      background: var(--neutral-50);
      color: var(--neutral-800);
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    svg {
      width: 1.1rem;
      height: 1.1rem;
    }

    @media (max-width: ${bp.small}) {
      padding: 0.4rem 0.5rem;
    }

    @media (max-width: ${bp.xsmall}) {
      padding: 0.35rem 0.4rem;
    }
  `,

  iconButtonDanger: css`
    border-color: #fecaca;
    color: #dc2626;

    &:hover:not(:disabled) {
      background: #fef2f2;
      color: #b91c1c;
    }
  `,

  listToolbar: css`
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem 1.25rem;
    border-bottom: 1px solid var(--neutral-100);
    flex-shrink: 0;
    min-width: 0;

    @media (max-width: ${bp.tablet}) {
      padding: 0.75rem 1rem;
      flex-wrap: wrap;
    }

    @media (max-width: ${bp.small}) {
      padding: 0.625rem 0.75rem;
      gap: 0.5rem;
    }

    @media (max-width: ${bp.xsmall}) {
      padding: 0.5rem;
      gap: 0.35rem;
    }
  `,

  selectAll: css`
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.8rem;
    color: var(--neutral-600);
    cursor: pointer;
    flex-shrink: 0;
    white-space: nowrap;
    user-select: none;

    input[type='checkbox'] {
      cursor: pointer;
      width: 1rem;
      height: 1rem;
      accent-color: var(--primary-500);
    }

    @media (max-width: ${bp.xsmall}) {
      span {
        display: none;
      }
    }
  `,

  searchWrapper: css`
    position: relative;
    flex: 1;
    min-width: 0;

    @media (max-width: ${bp.tablet}) {
      flex: 1 1 100%;
      order: -1;
    }
  `,

  searchIcon: css`
    position: absolute;
    left: 0.75rem;
    top: 50%;
    transform: translateY(-50%);
    color: var(--neutral-400);
    width: 1rem;
    height: 1rem;
    pointer-events: none;
  `,

  searchInput: css`
    width: 100%;
    padding: 0.55rem 0.75rem 0.55rem 2.25rem;
    border: 1px solid var(--neutral-200);
    border-radius: 0.6rem;
    font-size: 0.85rem;
    color: var(--neutral-800);
    background: white;
    transition: all 0.2s ease;
    box-sizing: border-box;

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

  unreadToggle: css`
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.55rem 0.85rem;
    border: 1px solid var(--neutral-200);
    border-radius: 0.6rem;
    background: white;
    color: var(--neutral-600);
    font-size: 0.8rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
    flex-shrink: 0;
    white-space: nowrap;
    user-select: none;

    &:hover {
      background: var(--neutral-50);
      border-color: var(--neutral-300);
    }

    svg {
      width: 1.05rem;
      height: 1.05rem;
    }

    @media (max-width: ${bp.xsmall}) {
      span {
        display: none;
      }
    }
  `,

  unreadToggleActive: css`
    background: var(--primary-50);
    border-color: var(--primary-300);
    color: var(--primary-700);

    &:hover {
      background: var(--primary-100);
      border-color: var(--primary-400);
    }
  `,

  list: css`
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    flex: 1;
    min-height: 0;
  `,

  listLoading: css`
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 2rem;
    color: var(--neutral-400);
    font-size: 0.9rem;
  `,

  listEmpty: css`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    padding: 2rem;
    color: var(--neutral-400);
    font-size: 0.9rem;
    text-align: center;

    @media (max-width: ${bp.xsmall}) {
      padding: 1rem;
      font-size: 0.85rem;
    }
  `,

  emailItem: (active: boolean) => css`
    /* Base properties (desktop) */
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    padding: 1rem 1.25rem;
    border-bottom: 1px solid var(--neutral-100);
    cursor: pointer;
    transition: background-color 0.15s ease;
    background: ${active ? 'var(--primary-50)' : 'white'};
    min-width: 0;

    &:hover {
      background: ${active ? 'var(--primary-50)' : 'var(--neutral-50)'};
    }

    /* Mobile overrides — put these AFTER the base styles */
    @media (max-width: 768px) {
      border-bottom: none !important;
      border-radius: 12px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      margin-bottom: 0.75rem;
      padding: 1rem;
    }
  `,

  emailItemRow: css`
    display: flex;
    gap: 0.5rem;
    align-items: flex-start;
    min-width: 0;
    width: 100%;
    overflow: hidden;
  `,

  emailItemCheckbox: css`
    margin-top: 0.25rem;
    flex-shrink: 0;
    cursor: pointer;
  `,

  emailItemContent: css`
    flex: 1;
    min-width: 0;
    max-width: 100%;
    overflow: hidden;
    width: 100%;
  `,

  emailItemSubject: (unread: boolean) => css`
    font-size: 0.95rem;
    font-weight: ${unread ? 700 : 600};
    color: var(--neutral-800);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
    max-width: 100%;
    display: block;
  `,

  emailItemMeta: css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    font-size: 0.8rem;
    color: var(--neutral-500);
    flex-wrap: wrap;
    min-width: 0;
  `,

  emailItemFrom: css`
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
  `,

  emailItemDate: css`
    flex-shrink: 0;
  `,

  unreadDot: css`
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--primary-500);
    flex-shrink: 0;
    vertical-align: middle;
  `,

  detailHeader: css`
    padding: 1.25rem 1.5rem;
    border-bottom: 1px solid var(--neutral-100);
    flex-shrink: 0;
    min-width: 0;

    @media (max-width: ${bp.tablet}) {
      padding: 1rem;
    }

    @media (max-width: ${bp.small}) {
      padding: 0.75rem;
    }

    @media (max-width: ${bp.xsmall}) {
      padding: 0.5rem;
    }
  `,

  detailToolbar: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 1rem;
    flex-wrap: wrap;

    @media (max-width: ${bp.xsmall}) {
      gap: 0.35rem;
      margin-bottom: 0.75rem;
    }
  `,

  detailSubject: css`
    font-size: 1.25rem;
    font-weight: 700;
    color: var(--neutral-800);
    margin: 0 0 0.75rem 0;
    word-break: break-word;

    @media (max-width: ${bp.small}) {
      font-size: 1rem;
    }

    @media (max-width: ${bp.xsmall}) {
      font-size: 0.95rem;
    }
  `,

  detailMeta: css`
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    font-size: 0.85rem;
    color: var(--neutral-500);
  `,

  detailBody: css`
    padding: 1.5rem;
    overflow-y: auto;
    flex: 1;
    min-height: 0;
    min-width: 0;
    font-size: 0.95rem;
    line-height: 1.6;
    color: var(--neutral-700);
    word-break: break-word;

    @media (max-width: ${bp.tablet}) {
      padding: 1rem;
    }

    @media (max-width: ${bp.small}) {
      padding: 0.75rem;
    }

    @media (max-width: ${bp.xsmall}) {
      padding: 0.5rem;
    }
  `,

  detailText: css`
    white-space: pre-wrap;
  `,

  detailLoading: css`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1rem;
    height: 100%;
    color: var(--neutral-400);
    font-size: 0.9rem;
  `,

  spinner: css`
    width: 32px;
    height: 32px;
    border: 3px solid var(--neutral-200);
    border-top-color: var(--primary-500);
    border-radius: 50%;
    animation: spin 0.7s linear infinite;

    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `,

  noSelection: css`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1rem;
    height: 100%;
    color: var(--neutral-400);
    font-size: 1rem;
    text-align: center;
    padding: 2rem;

    @media (max-width: ${bp.small}) {
      padding: 1rem;
      font-size: 0.9rem;
    }

    @media (max-width: ${bp.xsmall}) {
      padding: 0.75rem;
      font-size: 0.85rem;
    }
  `,

  errorBanner: css`
    background: #fef2f2;
    color: #b91c1c;
    border: 1px solid #fecaca;
    border-radius: 0.75rem;
    padding: 0.75rem 1rem;
    font-size: 0.85rem;
    flex-shrink: 0;
  `,

  loadingIndicator: css`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.6rem;
    padding: 1.25rem;
    color: var(--neutral-500);
    animation: fadeIn 0.3s ease forwards;

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(4px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `,

  loadingIndicatorText: css`
    font-size: 0.8rem;
    font-weight: 500;
  `,

  bouncingDots: css`
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.35rem;
  `,

  dot: css`
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--primary-500);
    animation: bounce 1.1s ease-in-out infinite both;

    @keyframes bounce {
      0%, 80%, 100% { transform: scale(0); }
      40% { transform: scale(1); }
    }
  `,

  dot1: css`
    animation-delay: -0.32s;
  `,

  dot2: css`
    animation-delay: -0.16s;
  `,

  dot3: css`
    animation-delay: 0s;
  `,

  loadError: css`
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
    text-align: center;
    color: #dc2626;
    font-size: 0.85rem;
    cursor: pointer;
    background: #fef2f2;
    border-top: 1px solid #fecaca;
    transition: background-color 0.2s ease;

    &:hover {
      background: #fee2e2;
    }
  `,

  backButton: css`
    @media (min-width: ${bp.tablet}) {
      display: none;
    }
  `,

  // Modal / compose styles
  modalContent: css`
    padding: 1.5rem;
    max-width: 500px;
  `,

  modalTitle: css`
    font-size: 1.25rem;
    font-weight: 600;
    color: var(--neutral-800);
    margin: 0 0 1.25rem 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
  `,

  modalClose: css`
    background: none;
    border: none;
    color: var(--neutral-500);
    cursor: pointer;
    padding: 0.25rem;
    display: flex;
    align-items: center;
    justify-content: center;

    &:hover {
      color: var(--neutral-800);
    }
  `,

  form: css`
    display: flex;
    flex-direction: column;
    gap: 1rem;
  `,

  field: css`
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  `,

  label: css`
    font-size: 0.8rem;
    font-weight: 500;
    color: var(--neutral-600);
  `,

  input: css`
    padding: 0.75rem;
    border: 1px solid var(--neutral-300);
    border-radius: 0.5rem;
    font-size: 0.9rem;
    color: var(--neutral-800);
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

  textarea: css`
    padding: 0.75rem;
    border: 1px solid var(--neutral-300);
    border-radius: 0.5rem;
    font-size: 0.9rem;
    color: var(--neutral-800);
    min-height: 160px;
    resize: vertical;
    font-family: inherit;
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

  modalActions: css`
    display: flex;
    justify-content: flex-end;
    gap: 0.75rem;
    padding-top: 0.5rem;
  `,

  sendButton: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.25rem;
    border: none;
    border-radius: 0.5rem;
    background: var(--primary-500);
    color: white;
    font-size: 0.9rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover:not(:disabled) {
      background: var(--primary-600);
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `,

  cancelButton: css`
    padding: 0.75rem 1.25rem;
    border: 1px solid var(--neutral-300);
    border-radius: 0.5rem;
    background: white;
    color: var(--neutral-700);
    font-size: 0.9rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover:not(:disabled) {
      background: var(--neutral-50);
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `,
};

const formatSender = (sender: EmailMessage['from']) => {
  if (!sender) return '-';
  if (typeof sender === 'string') return sender;
  return sender.name ? `${sender.name} <${sender.address}>` : sender.address;
};

const formatDate = (date: string) => {
  try {
    return new Date(date).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return date;
  }
};

const LoadingIndicator = ({
  currentPage,
  totalPages,
}: {
  currentPage: number;
  totalPages: number;
}) => {
  const showPageCount = totalPages > 0;
  return (
    <div className={styles.loadingIndicator}>
      <div className={styles.bouncingDots}>
        <span className={cx(styles.dot, styles.dot1)} />
        <span className={cx(styles.dot, styles.dot2)} />
        <span className={cx(styles.dot, styles.dot3)} />
      </div>
      <span className={styles.loadingIndicatorText}>
        {showPageCount
          ? `Carregando página ${currentPage} de ${totalPages}...`
          : 'Carregando mais emails...'}
      </span>
    </div>
  );
};

export default function EmailManager() {
  const queryClient = useQueryClient();
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [selectedUids, setSelectedUids] = useState<Set<string>>(new Set());
  const [composeOpen, setComposeOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [unreadOnly, setUnreadOnly] = useState(false);

  const [composeForm, setComposeForm] = useState<SendEmailRequest>({
    to: '',
    subject: '',
    text: '',
  });

  const { data: account, isLoading: isLoadingAccount } = useQuery({
    queryKey: ['myEmailAccount'],
    queryFn: () => emailService.getMyAccount(),
    staleTime: 5 * 60 * 1000,
  });

  const listRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const {
    emails,
    isLoading: isLoadingEmails,
    isLoadingMore,
    hasMore,
    loadError,
    refetch: refetchEmails,
    loadMore,
    currentPage,
    totalPages,
  } = useEmailsWithContent({ mailboxPath: 'INBOX', limit: 30, q: debouncedSearch || undefined, unreadOnly });

  // Debounce da busca: 400ms depois que o usuario para de digitar
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Refs para o observer sempre ter os valores mais recentes
  const hasMoreRef = useRef(hasMore);
  const isLoadingMoreRef = useRef(isLoadingMore);
  const loadMoreRef = useRef(loadMore);

  useEffect(() => {
    hasMoreRef.current = hasMore;
    isLoadingMoreRef.current = isLoadingMore;
    loadMoreRef.current = loadMore;
  }, [hasMore, isLoadingMore, loadMore]);

  // Callback ref para o sentinel: recria o observer sempre que o elemento
  // aparecer/desaparecer, evitando que fique preso em estado inválido.
  const sentinelRef = useCallback((node: HTMLDivElement | null) => {
    if (observerRef.current) {
      observerRef.current.disconnect();
      observerRef.current = null;
    }

    if (!node || !hasMoreRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasMoreRef.current && !isLoadingMoreRef.current) {
          loadMoreRef.current();
        }
      },
      { root: listRef.current, threshold: 0.1 }
    );

    observer.observe(node);
    observerRef.current = observer;
  }, []);

  // Conteudo do email selecionado carrega sob demanda via API
  const { data: selectedEmail, isLoading: isLoadingSelected } = useQuery({
    queryKey: ['email', selectedUid],
    queryFn: () => emailService.getEmail(selectedUid!),
    enabled: !!selectedUid,
    staleTime: 60_000,
  });

  const sendEmailMutation = useMutation({
    mutationFn: (data: SendEmailRequest) => emailService.sendEmail(data),
    onSuccess: () => {
      setComposeOpen(false);
      setComposeForm({ to: '', subject: '', text: '' });
      void queryClient.invalidateQueries({ queryKey: ['emailsWithContent'] });
    },
    onError: (err: Error) => {
      setErrorMessage(err.message || 'Erro ao enviar email');
    },
  });

  const deleteEmailMutation = useMutation({
    mutationFn: (uid: string) => emailService.deleteEmail(uid),
    onSuccess: () => {
      setSelectedUid(null);
      void queryClient.invalidateQueries({ queryKey: ['emailsWithContent'] });
    },
    onError: (err: Error) => {
      setErrorMessage(err.message || 'Erro ao remover email');
    },
  });

  const markAsReadMutation = useMutation({
    mutationFn: (uid: string) => emailService.markAsRead(uid),
    onSuccess: (_data, uid) => {
      void queryClient.invalidateQueries({ queryKey: ['emailsWithContent'] });
      void queryClient.invalidateQueries({ queryKey: ['email-notifications'] });
      // Atualiza o cache local pra seen=true, senao o useEffect entra em loop
      queryClient.setQueryData(['email', uid], (old: any) => {
        if (!old) return old;
        return { ...old, seen: true };
      });
    },
  });

  useEffect(() => {
    if (selectedEmail && !selectedEmail.seen && selectedUid && !markAsReadMutation.isPending) {
      markAsReadMutation.mutate(selectedUid);
    }
  }, [selectedEmail, selectedUid, markAsReadMutation]);

  const handleSelectEmail = useCallback((uid: string) => {
    setSelectedUid(uid);
    setErrorMessage(null);
  }, []);

  const handleBackToList = useCallback(() => {
    setSelectedUid(null);
  }, []);

  const handleOpenCompose = useCallback(() => {
    setComposeForm({ to: '', subject: '', text: '' });
    setComposeOpen(true);
    setErrorMessage(null);
  }, []);

  const handleCloseCompose = useCallback(() => {
    setComposeOpen(false);
  }, []);

  const handleComposeChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;
      setComposeForm((prev) => ({ ...prev, [name]: value }));
    },
    []
  );

  const handleSend = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!composeForm.to.trim() || !composeForm.subject.trim()) return;
      await sendEmailMutation.mutateAsync({
        to: composeForm.to.trim(),
        subject: composeForm.subject.trim(),
        text: composeForm.text,
      });
    },
    [composeForm, sendEmailMutation]
  );

  const handleDelete = useCallback(async () => {
    if (!selectedUid) return;
    if (!window.confirm('Deseja realmente remover este email?')) return;
    await deleteEmailMutation.mutateAsync(selectedUid);
  }, [selectedUid, deleteEmailMutation]);

  const sortedEmails = useMemo(() => {
    return [...emails].sort((a, b) => {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
  }, [emails]);

  // Selection handlers
  const bulkDeleteMutation = useMutation({
    mutationFn: async (uids: string[]) => {
      await Promise.all(uids.map((uid) => emailService.deleteEmail(uid)));
    },
    onSuccess: (_data, uids) => {
      setSelectedUids(new Set());
      setSelectedUid(null);
      setErrorMessage(`${uids.length} email(s) removido(s)`);
      setTimeout(() => setErrorMessage(null), 3000);
      void queryClient.invalidateQueries({ queryKey: ['emailsWithContent'] });
    },
    onError: (err: Error) => {
      setErrorMessage(err.message || 'Erro ao remover emails');
    },
  });

  const toggleSelectEmail = useCallback((uid: string, e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    setSelectedUids((prev) => {
      const next = new Set(prev);
      if (next.has(uid)) next.delete(uid);
      else next.add(uid);
      return next;
    });
  }, []);

  const selectAll = useCallback(() => {
    setSelectedUids(new Set(sortedEmails.map((e) => e.uid)));
  }, [sortedEmails]);

  const deselectAll = useCallback(() => {
    setSelectedUids(new Set());
  }, []);

  const handleBulkDelete = useCallback(async () => {
    if (selectedUids.size === 0) return;
    if (!window.confirm(`Deseja remover ${selectedUids.size} email(s)?`)) return;
    await bulkDeleteMutation.mutateAsync(Array.from(selectedUids));
  }, [selectedUids, bulkDeleteMutation]);

  const isMobileListHidden = !!selectedUid;
  const isMobileDetailHidden = !selectedUid;

  const allSelected = sortedEmails.length > 0 && selectedUids.size === sortedEmails.length;

  return (
    <div className={styles.page}>
      {errorMessage && <div className={styles.errorBanner}>{errorMessage}</div>}

      <header className={styles.header}>
        <div className={styles.headerInfo}>
          <h1 className={styles.headerTitle}>
            <MdMail size={24} />
            Email
          </h1>
          <span className={styles.headerSubtitle}>
            {isLoadingAccount
              ? 'Carregando...'
              : account
              ? `${account.displayName || account.email} (${account.email})`
              : 'Conta não carregada'}
          </span>
        </div>
        <button
          className={styles.composeButton}
          onClick={handleOpenCompose}
          disabled={sendEmailMutation.isPending}
          title="Escrever email"
        >
          <MdAdd size={20} />
          <span className={styles.composeButtonText}>Escrever</span>
        </button>
      </header>

      <div className={styles.layout}>
        <div className={styles.listPanel(isMobileListHidden)}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>
              <MdInbox size={20} />
              <span>Caixa de Entrada</span>
            </h2>
            <div className={styles.panelActions}>
              {selectedUids.size > 0 ? (
                <>
                  <span className={styles.selectionCount}>
                    {selectedUids.size} selecionado(s)
                  </span>
                  <button
                    className={styles.iconButton}
                    onClick={deselectAll}
                    title="Limpar seleção"
                  >
                    <MdClose />
                  </button>
                  <button
                    className={cx(styles.iconButton, styles.iconButtonDanger)}
                    onClick={handleBulkDelete}
                    disabled={bulkDeleteMutation.isPending}
                    title="Remover selecionados"
                  >
                    <MdDelete />
                  </button>
                </>
              ) : (
                <button
                  className={styles.iconButton}
                  onClick={() => refetchEmails()}
                  disabled={isLoadingEmails}
                  title="Atualizar"
                >
                  <MdRefresh />
                </button>
              )}
            </div>
          </div>

          <div className={styles.listToolbar}>
            <label className={styles.selectAll} title="Selecionar todos os emails visíveis">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={allSelected ? deselectAll : selectAll}
                disabled={sortedEmails.length === 0}
              />
              <span>Todos</span>
            </label>

            <div className={styles.searchWrapper}>
              <MdSearch className={styles.searchIcon} />
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Buscar emails..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                disabled={isLoadingEmails}
              />
            </div>

            <button
              className={cx(styles.unreadToggle, unreadOnly && styles.unreadToggleActive)}
              onClick={() => setUnreadOnly((prev) => !prev)}
              title={unreadOnly ? 'Mostrar todos os emails' : 'Mostrar apenas emails não lidos'}
              aria-pressed={unreadOnly}
            >
              <MdMarkEmailUnread />
              <span>Não lidos</span>
            </button>
          </div>

          <div className={styles.list} ref={listRef}>
            {isLoadingEmails ? (
              <div className={styles.listLoading}>Carregando emails...</div>
            ) : sortedEmails.length === 0 ? (
              <div className={styles.listEmpty}>
                <MdMail size={32} />
                <span>Nenhum email encontrado</span>
              </div>
            ) : (
              <>
                {sortedEmails.map((email) => {
                  const unread = !email.seen;
                  return (
                    <div
                      key={email.uid}
                      className={styles.emailItem(email.uid === selectedUid)}
                      onClick={() => handleSelectEmail(email.uid)}
                      data-email-uid={email.uid}
                    >
                      <div className={styles.emailItemRow}>
                        <input
                          type="checkbox"
                          className={styles.emailItemCheckbox}
                          checked={selectedUids.has(email.uid)}
                          onChange={(e) => toggleSelectEmail(email.uid, e)}
                          onClick={(e) => e.stopPropagation()}
                        />
                        <div className={styles.emailItemContent}>
                          <div className={styles.emailItemSubject(unread)}>{email.subject || '(Sem assunto)'}</div>
                          <div className={styles.emailItemMeta}>
                            <span className={styles.emailItemFrom}>
                              {unread && <span className={styles.unreadDot} />}
                              {formatSender(email.from)}
                            </span>
                            <span className={styles.emailItemDate}>{formatDate(email.date)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {isLoadingMore && (
                  <LoadingIndicator currentPage={currentPage} totalPages={totalPages} />
                )}
                {loadError && (
                  <div
                    className={styles.loadError}
                    onClick={() => loadMore()}
                  >
                    Erro ao carregar. Clique para tentar novamente.
                  </div>
                )}
                {hasMore && !isLoadingMore && !loadError && (
                  <div ref={sentinelRef} style={{ height: 1 }} />
                )}
              </>
            )}
          </div>
        </div>

        <div className={styles.detailPanel(isMobileDetailHidden)}>
          {isLoadingSelected ? (
            <div className={styles.detailBody}>
              <div className={styles.detailLoading}>
                <div className={styles.spinner} />
                <span>Carregando conteúdo...</span>
              </div>
            </div>
          ) : selectedEmail ? (
            <>
              <div className={styles.detailHeader}>
                <div className={styles.detailToolbar}>
                  <button
                    className={cx(styles.iconButton, styles.backButton)}
                    onClick={handleBackToList}
                    title="Voltar"
                  >
                    <MdArrowBack />
                  </button>
                  <button
                    className={styles.iconButton}
                    onClick={() => selectedUid && markAsReadMutation.mutate(selectedUid)}
                    disabled={selectedEmail.seen || markAsReadMutation.isPending}
                    title="Marcar como lido"
                  >
                    <MdMarkEmailRead />
                  </button>
                  <button
                    className={cx(styles.iconButton, styles.iconButtonDanger)}
                    onClick={handleDelete}
                    disabled={deleteEmailMutation.isPending}
                    title="Remover"
                  >
                    <MdDelete />
                  </button>
                </div>
                <h2 className={styles.detailSubject}>{selectedEmail.subject || '(Sem assunto)'}</h2>
                <div className={styles.detailMeta}>
                  <span>
                    <strong>De:</strong> {formatSender(selectedEmail.from)}
                  </span>
                  <span>
                    <strong>Data:</strong> {formatDate(selectedEmail.date)}
                  </span>
                </div>
              </div>

              <div className={styles.detailBody}>
                {selectedEmail.html ? (
                  <div dangerouslySetInnerHTML={{ __html: selectedEmail.html }} />
                ) : selectedEmail.text ? (
                  <div className={styles.detailText}>{selectedEmail.text}</div>
                ) : (
                  <div className={styles.listEmpty}>Este email não possui conteúdo.</div>
                )}
              </div>
            </>
          ) : (
            <div className={styles.noSelection}>
              <MdMail size={48} />
              <span>Selecione um email para visualizar o conteúdo</span>
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={composeOpen} onClose={handleCloseCompose} size="lg">
        <div className={styles.modalContent}>
          <h3 className={styles.modalTitle}>
            <span>Escrever Email</span>
            <button className={styles.modalClose} onClick={handleCloseCompose}>
              <MdClose size={20} />
            </button>
          </h3>
          <form className={styles.form} onSubmit={handleSend}>
            <div className={styles.field}>
              <label className={styles.label}>Para</label>
              <input
                type="email"
                name="to"
                className={styles.input}
                placeholder="destinatario@exemplo.com"
                value={composeForm.to}
                onChange={handleComposeChange}
                disabled={sendEmailMutation.isPending}
                required
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Assunto</label>
              <input
                type="text"
                name="subject"
                className={styles.input}
                placeholder="Assunto do email"
                value={composeForm.subject}
                onChange={handleComposeChange}
                disabled={sendEmailMutation.isPending}
                required
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Mensagem</label>
              <textarea
                name="text"
                className={styles.textarea}
                placeholder="Digite sua mensagem..."
                value={composeForm.text}
                onChange={handleComposeChange}
                disabled={sendEmailMutation.isPending}
              />
            </div>
            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={handleCloseCompose}
                disabled={sendEmailMutation.isPending}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className={styles.sendButton}
                disabled={sendEmailMutation.isPending}
              >
                <MdSend size={16} />
                {sendEmailMutation.isPending ? 'Enviando...' : 'Enviar'}
              </button>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
}
