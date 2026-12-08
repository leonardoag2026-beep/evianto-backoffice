import { useMutation, useQuery, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import customerServiceApi, {
    type Conversation,
    type Interaction,
    type PaginatedConversationsResponse,
    type PaginatedInteractionsResponse,
    type GetConversationsParams,
    type GetInteractionsParams,
    type SendMessageRequest,
} from '../../../api/services/customer-service.service';

export const CONVERSATIONS_KEYS = {
    all: ['customer-service', 'conversations'] as const,
    lists: () => [...CONVERSATIONS_KEYS.all, 'list'] as const,
    list: (filters?: object) => [...CONVERSATIONS_KEYS.lists(), filters] as const,
    details: () => [...CONVERSATIONS_KEYS.all, 'detail'] as const,
    detail: (id: string) => [...CONVERSATIONS_KEYS.details(), id] as const,
};

export const INTERACTIONS_KEYS = {
    all: ['customer-service', 'interactions'] as const,
    byConversation: (conversationId: string) =>
        [...INTERACTIONS_KEYS.all, 'byConversation', conversationId] as const,
    list: (conversationId: string, filters?: object) =>
        [...INTERACTIONS_KEYS.byConversation(conversationId), filters] as const,
};

export const useConversations = (params?: GetConversationsParams) => {
    return useQuery<PaginatedConversationsResponse>({
        queryKey: CONVERSATIONS_KEYS.list(params),
        queryFn: () => customerServiceApi.getConversations(params),
        refetchInterval: 10000,
    });
};

export const usePendingConversations = () => {
    return useQuery<PaginatedConversationsResponse>({
        queryKey: CONVERSATIONS_KEYS.list({ status: 'pending_human', page: 1, limit: 50 }),
        queryFn: () => customerServiceApi.getConversations({ status: 'pending_human', page: 1, limit: 50 }),
        refetchInterval: 6000,
        refetchIntervalInBackground: true,
    });
};

export const useConversation = (conversationId: string, enabled = true) => {
    return useQuery<Conversation>({
        queryKey: CONVERSATIONS_KEYS.detail(conversationId),
        queryFn: () => customerServiceApi.getConversation(conversationId),
        enabled: enabled && !!conversationId,
        refetchInterval: 10000,
    });
};

export const useInteractions = (conversationId: string) => {
    return useInfiniteQuery<PaginatedInteractionsResponse, Error, PaginatedInteractionsResponse, readonly string[], string | undefined>({
        queryKey: INTERACTIONS_KEYS.byConversation(conversationId),
        queryFn: ({ pageParam }) =>
            customerServiceApi.getInteractions(conversationId, {
                order: 'desc',
                limit: 50,
                before: pageParam,
            }),
        getNextPageParam: (lastPage) => {
            if (lastPage.interactions.length < 50) return undefined;
            const last = lastPage.interactions[lastPage.interactions.length - 1];
            return last?.createdAt;
        },
        initialPageParam: undefined,
        enabled: !!conversationId,
        staleTime: 0,
        refetchInterval: 5000,
    });
};

export const useUpdateConversationStatus = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ conversationId, status }: { conversationId: string; status: string }) =>
            customerServiceApi.updateStatus(conversationId, status),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: CONVERSATIONS_KEYS.lists() });
            queryClient.invalidateQueries({
                queryKey: CONVERSATIONS_KEYS.detail(variables.conversationId),
            });
        },
    });
};

export const useAssignConversation = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            conversationId,
            assignedToId,
        }: {
            conversationId: string;
            assignedToId: string;
        }) => customerServiceApi.assignConversation(conversationId, assignedToId),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: CONVERSATIONS_KEYS.lists() });
            queryClient.invalidateQueries({
                queryKey: CONVERSATIONS_KEYS.detail(variables.conversationId),
            });
        },
    });
};

export const useSendMessage = (conversationId: string) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: SendMessageRequest) =>
            customerServiceApi.sendMessage(conversationId, data),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: INTERACTIONS_KEYS.byConversation(conversationId),
            });
            queryClient.invalidateQueries({ queryKey: CONVERSATIONS_KEYS.lists() });
        },
    });
};

// Helper to flatten and sort interactions from infinite query
export const getAllInteractions = (data?: { pages: PaginatedInteractionsResponse[] }): Interaction[] => {
    if (!data) return [];
    const all = data.pages.flatMap(page => page.interactions);
    return [...all].sort((a, b) => 
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
};
