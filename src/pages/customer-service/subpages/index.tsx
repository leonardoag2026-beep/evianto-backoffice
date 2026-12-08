import { useState, useEffect, useCallback } from 'react';
import { css } from '@emotion/css';
import { useDebounce } from 'use-debounce';
import ConversationList from '../../../modules/customer-service/components/conversation-list';
import ChatWindow from '../../../modules/customer-service/components/chat-window';
import ConversationHeader from '../../../modules/customer-service/components/conversation-header';
import {
    useConversations,
    useInteractions,
    useUpdateConversationStatus,
    useAssignConversation,
    useSendMessage,
    useConversation,
    getAllInteractions,
} from '../../../modules/customer-service/hooks/customer-service.hooks';
import type { Conversation } from '../../../api/services/customer-service.service';
import { MdFilterList, MdArrowBack, MdSearch } from 'react-icons/md';
import { useHermesBubble } from '../../../shared/context/hermes-bubble.context';

const bp = {
    desktop: '1024px',
    tablet: '768px',
    mobile: '480px',
};

const styles = {
    page: css`
        display: flex;
        flex-direction: column;
        height: calc(100vh - 4rem);
        padding: 1.5rem;
        box-sizing: border-box;
        overflow: hidden;
        background-color: var(--neutral-50);

        @media (max-width: ${bp.tablet}) {
            position: fixed;
            top: 56px;
            left: 0;
            right: 0;
            bottom: 0;
            height: calc(100svh - 56px);
            padding: 0;
            background-color: white;
            z-index: 1;
        }
    `,
    layout: css`
        display: flex;
        flex: 1;
        min-height: 0;
        min-width: 0;
        max-width: 1440px;
        width: 100%;
        margin: 0 auto;
        gap: 1.25rem;

        @media (max-width: ${bp.tablet}) {
            gap: 0;
            max-width: none;
        }
    `,
    sidebar: css`
        width: 380px;
        min-width: 380px;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        background-color: white;
        border: 1px solid var(--neutral-100);
        border-radius: 1rem;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);

        @media (max-width: ${bp.desktop}) {
            width: 320px;
            min-width: 320px;
        }

        @media (max-width: ${bp.tablet}) {
            width: 100%;
            min-width: 0;
            height: 100%;
            border-radius: 0;
            border: none;
            box-shadow: none;
        }
    `,
    sidebarHidden: css`
        @media (max-width: ${bp.tablet}) {
            display: none;
        }
    `,
    sidebarHeader: css`
        padding: 1.25rem 1.5rem;
        border-bottom: 1px solid var(--neutral-100);
        flex-shrink: 0;

        @media (max-width: ${bp.tablet}) {
            padding: 1rem;
        }
    `,
    sidebarTitle: css`
        font-size: 1.25rem;
        font-weight: 700;
        color: var(--neutral-800);
        margin: 0;

        @media (max-width: ${bp.tablet}) {
            font-size: 1.1rem;
        }
    `,
    sidebarSubtitle: css`
        font-size: 0.8rem;
        color: var(--neutral-400);
        margin-top: 0.25rem;
    `,
    searchContainer: css`
        padding: 0.75rem 1rem;
        border-bottom: 1px solid var(--neutral-100);
        flex-shrink: 0;

        @media (max-width: ${bp.tablet}) {
            padding: 0.5rem 0.75rem;
        }
    `,
    searchWrapper: css`
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem 0.75rem;
        background-color: var(--neutral-50);
        border: 1px solid var(--neutral-100);
        border-radius: 0.75rem;
        transition: border-color 0.15s ease, box-shadow 0.15s ease;

        &:focus-within {
            border-color: var(--primary-300);
            box-shadow: 0 0 0 3px var(--primary-100);
        }
    `,
    searchIcon: css`
        color: var(--neutral-400);
        font-size: 1.1rem;
        flex-shrink: 0;
    `,
    searchInput: css`
        flex: 1;
        border: none;
        background: transparent;
        outline: none;
        font-family: "Montserrat", sans-serif;
        font-size: 0.85rem;
        color: var(--neutral-700);
        min-width: 0;

        &::placeholder {
            color: var(--neutral-400);
        }
    `,
    filtersContainer: css`
        display: flex;
        gap: 0.5rem;
        padding: 0.75rem 1rem;
        border-bottom: 1px solid var(--neutral-100);
        overflow-x: auto;
        flex-shrink: 0;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: none;
        -ms-overflow-style: none;

        &::-webkit-scrollbar {
            display: none;
        }

        @media (max-width: ${bp.tablet}) {
            padding: 0.5rem 0.75rem;
            gap: 0.4rem;
        }
    `,
    filterTab: css`
        padding: 0.45rem 0.9rem;
        border: none;
        border-radius: 9999px;
        background-color: transparent;
        font-family: "Montserrat", sans-serif;
        font-size: 0.8rem;
        font-weight: 500;
        color: var(--neutral-500);
        cursor: pointer;
        white-space: nowrap;
        transition: all 0.2s ease;
        flex-shrink: 0;

        &:hover {
            background-color: var(--primary-50);
            color: var(--primary-600);
        }

        @media (max-width: ${bp.mobile}) {
            font-size: 0.75rem;
            padding: 0.4rem 0.75rem;
        }
    `,
    filterTabActive: css`
        background-color: var(--primary-500);
        color: white;

        &:hover {
            background-color: var(--primary-600);
            color: white;
        }
    `,
    groupedList: css`
        display: flex;
        flex-direction: column;
        overflow-y: auto;
        flex: 1;
        min-height: 0;
    `,
    group: css`
        & > div:last-child {
            flex: 0 0 auto;
            overflow-y: visible;
            min-height: auto;
        }
    `,
    groupHeader: css`
        padding: 0.6rem 1.25rem;
        font-size: 0.7rem;
        font-weight: 700;
        text-transform: uppercase;
        color: var(--neutral-400);
        background-color: var(--neutral-50);
        border-bottom: 1px solid var(--neutral-100);
        letter-spacing: 0.05em;

        @media (max-width: ${bp.tablet}) {
            padding: 0.5rem 1rem;
        }
    `,
    listLoading: css`
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 2rem;
        color: var(--neutral-300);
        font-size: 0.9rem;
    `,
    listEmpty: css`
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        padding: 2rem;
        color: var(--neutral-300);
        font-size: 0.85rem;
    `,
    chatArea: css`
        flex: 1;
        display: flex;
        flex-direction: column;
        min-width: 0;
        background-color: white;
        border: 1px solid var(--neutral-100);
        border-radius: 1rem;
        overflow: hidden;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);

        @media (max-width: ${bp.tablet}) {
            width: 100%;
            height: 100%;
            border-radius: 0;
            border: none;
            box-shadow: none;
        }
    `,
    chatHidden: css`
        @media (max-width: ${bp.tablet}) {
            display: none;
        }
    `,
    chatVisible: css`
        @media (max-width: ${bp.tablet}) {
            display: flex;
        }
    `,
    backButton: css`
        display: none;

        @media (max-width: ${bp.tablet}) {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 2.5rem;
            height: 2.5rem;
            margin: 0 0.25rem 0 -0.5rem;
            border: none;
            background: transparent;
            color: var(--neutral-600);
            cursor: pointer;
            font-size: 1.25rem;
            flex-shrink: 0;
            border-radius: 50%;
            transition: background-color 0.15s ease;

            &:hover {
                background-color: var(--neutral-100);
            }

            &:active {
                background-color: var(--neutral-200);
            }
        }

        @media (max-width: ${bp.mobile}) {
            width: 2.25rem;
            height: 2.25rem;
            font-size: 1.1rem;
            margin-left: -0.25rem;
        }
    `,
    headerWrapper: css`
        display: flex;
        align-items: center;
        flex-shrink: 0;
        border-bottom: 1px solid var(--neutral-100);
        background-color: white;
    `,
    noSelection: css`
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 1rem;
        height: 100%;
        color: var(--neutral-300);
        font-size: 1rem;
        text-align: center;
        padding: 2rem;
    `,
    noSelectionIcon: css`
        opacity: 0.6;
    `,
};

const statusFilters: { label: string; value: string | undefined }[] = [
    { label: 'Todas', value: undefined },
    { label: 'Aguardando', value: 'pending_human' },
    { label: 'Em Atendimento', value: 'human_assigned' },
    { label: 'Ativo', value: 'active' },
    { label: 'Resolvido', value: 'resolved' },
    { label: 'Fechado', value: 'closed' },
];

interface ConversationGroup {
    label: string;
    items: Conversation[];
}

const getConversationGroups = (conversations: Conversation[]): ConversationGroup[] => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const weekStart = new Date(today);
    weekStart.setDate(weekStart.getDate() - today.getDay());
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const sorted = [...conversations].sort((a, b) => {
        const aDate = new Date(a.lastMessageAt || a.createdAt).getTime();
        const bDate = new Date(b.lastMessageAt || b.createdAt).getTime();
        return bDate - aDate;
    });

    const groups: Record<string, Conversation[]> = {
        Hoje: [],
        Ontem: [],
        'Esta semana': [],
        'Este mês': [],
        'Mais antigo': [],
    };

    sorted.forEach((conv) => {
        const date = new Date(conv.lastMessageAt || conv.createdAt);
        const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());

        if (dateOnly.getTime() >= today.getTime()) {
            groups['Hoje'].push(conv);
        } else if (dateOnly.getTime() >= yesterday.getTime()) {
            groups['Ontem'].push(conv);
        } else if (dateOnly.getTime() >= weekStart.getTime()) {
            groups['Esta semana'].push(conv);
        } else if (dateOnly.getTime() >= monthStart.getTime()) {
            groups['Este mês'].push(conv);
        } else {
            groups['Mais antigo'].push(conv);
        }
    });

    return [
        { label: 'Hoje', items: groups['Hoje'] },
        { label: 'Ontem', items: groups['Ontem'] },
        { label: 'Esta semana', items: groups['Esta semana'] },
        { label: 'Este mês', items: groups['Este mês'] },
        { label: 'Mais antigo', items: groups['Mais antigo'] },
    ].filter((group) => group.items.length > 0);
};

interface GroupedConversationListProps {
    conversations: Conversation[];
    selectedId: string | null;
    onSelect: (conversation: Conversation) => void;
    isLoading: boolean;
}

const GroupedConversationList: React.FC<GroupedConversationListProps> = ({
    conversations,
    selectedId,
    onSelect,
    isLoading,
}) => {
    if (isLoading) {
        return (
            <div className={styles.groupedList}>
                <div className={styles.listLoading}>Carregando conversas...</div>
            </div>
        );
    }

    if (conversations.length === 0) {
        return (
            <div className={styles.groupedList}>
                <div className={styles.listEmpty}>
                    <MdFilterList size={32} />
                    <span>Nenhuma conversa encontrada</span>
                </div>
            </div>
        );
    }

    const groups = getConversationGroups(conversations);

    return (
        <div className={styles.groupedList}>
            {groups.map((group) => (
                <div key={group.label} className={styles.group}>
                    <div className={styles.groupHeader}>{group.label}</div>
                    <ConversationList
                        conversations={group.items}
                        selectedId={selectedId}
                        onSelect={onSelect}
                        isLoading={false}
                    />
                </div>
            ))}
        </div>
    );
};

const CustomerServiceIndex: React.FC = () => {
    const [statusFilter, setStatusFilter] = useState<string | undefined>('pending_human');
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearchTerm] = useDebounce(searchTerm, 300);
    const [prevDebouncedSearch, setPrevDebouncedSearch] = useState(debouncedSearchTerm);

    if (debouncedSearchTerm !== prevDebouncedSearch) {
        setPrevDebouncedSearch(debouncedSearchTerm);
        setPage(1);
    }

    const { data: conversationsData, isLoading: isLoadingList } = useConversations({
        page,
        limit: 50,
        status: statusFilter,
        search: debouncedSearchTerm || undefined,
    });

    const { data: selectedConversation } = useConversation(selectedId || '', !!selectedId);

    const {
        data: interactionsData,
        isLoading: isLoadingInteractions,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useInteractions(selectedId || '');

    const updateStatus = useUpdateConversationStatus();
    const assignConversation = useAssignConversation();
    const sendMessage = useSendMessage(selectedId || '');

    const conversations = conversationsData?.conversations || [];

    const handleSelect = useCallback((conversation: Conversation) => {
        setSelectedId(conversation.id);
    }, []);

    const handleBack = useCallback(() => {
        setSelectedId(null);
    }, []);

    const handleStatusChange = useCallback(
        async (status: string) => {
            if (!selectedId) return;

            if (status === 'human_assigned') {
                await assignConversation.mutateAsync({
                    conversationId: selectedId,
                    assignedToId: 'self',
                });
            } else {
                await updateStatus.mutateAsync({
                    conversationId: selectedId,
                    status,
                });
            }
        },
        [selectedId, updateStatus, assignConversation]
    );

    const handleSendMessage = useCallback(
        async (content: string) => {
            await sendMessage.mutateAsync({ content });
        },
        [sendMessage]
    );

    const interactions = getAllInteractions(interactionsData);

    const handleLoadMore = useCallback(() => {
        if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
    }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

    const { setBubbleHidden } = useHermesBubble();
    useEffect(() => {
        const isMobile = window.innerWidth <= 768;
        setBubbleHidden(isMobile && !!selectedId);
    }, [selectedId, setBubbleHidden]);

    return (
        <div className={styles.page}>
            <div className={styles.layout}>
                <div className={`${styles.sidebar} ${selectedId ? styles.sidebarHidden : ''}`}>
                    <div className={styles.sidebarHeader}>
                        <h1 className={styles.sidebarTitle}>Atendimento</h1>
                        <p className={styles.sidebarSubtitle}>Gerencie conversas em um só lugar</p>
                    </div>
                    <div className={styles.searchContainer}>
                        <div className={styles.searchWrapper}>
                            <MdSearch className={styles.searchIcon} aria-hidden="true" />
                            <input
                                type="text"
                                className={styles.searchInput}
                                placeholder="Buscar por nome, telefone ou ID..."
                                aria-label="Buscar conversas por nome, telefone ou ID"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className={styles.filtersContainer}>
                        {statusFilters.map((filter) => (
                            <button
                                key={filter.label}
                                className={`${styles.filterTab} ${
                                    statusFilter === filter.value ? styles.filterTabActive : ''
                                }`}
                                onClick={() => {
                                    setStatusFilter(filter.value);
                                    setPage(1);
                                }}
                            >
                                {filter.label}
                            </button>
                        ))}
                    </div>
                    <GroupedConversationList
                        conversations={conversations}
                        selectedId={selectedId}
                        onSelect={handleSelect}
                        isLoading={isLoadingList}
                    />
                </div>
                <div className={`${styles.chatArea} ${selectedId ? styles.chatVisible : styles.chatHidden}`}>
                    {selectedConversation ? (
                        <>
                            <div className={styles.headerWrapper}>
                                <button
                                    className={styles.backButton}
                                    onClick={handleBack}
                                    title="Voltar"
                                    aria-label="Voltar para a lista de conversas"
                                >
                                    <MdArrowBack />
                                </button>
                                <ConversationHeader
                                    conversation={selectedConversation}
                                    onStatusChange={handleStatusChange}
                                />
                            </div>
                            <ChatWindow
                                interactions={interactions}
                                status={selectedConversation.status}
                                isLoading={isLoadingInteractions}
                                isLoadingMore={isFetchingNextPage}
                                hasNextPage={hasNextPage}
                                onLoadMore={handleLoadMore}
                                onSendMessage={handleSendMessage}
                                isSending={sendMessage.isPending}
                            />
                        </>
                    ) : (
                        <div className={styles.noSelection}>
                            <MdFilterList size={48} className={styles.noSelectionIcon} />
                            <span>Selecione uma conversa para visualizar</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CustomerServiceIndex;
