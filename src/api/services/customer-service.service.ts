import axiosInstance from '../axiosInstance';

export interface Conversation {
    id: string;
    status: string;
    source: string;
    externalId: string;
    customerName: string | null;
    customerPhone: string | null;
    customerEmail: string | null;
    assignedTo: string | null;
    assignedAt: string | null;
    lastMessageAt: string | null;
    lastMessagePreview: string | null;
    metadata: Record<string, any> | null;
    interactions?: Interaction[];
    createdAt: string;
    updatedAt: string;
}

export interface Interaction {
    id: string;
    conversationId: string;
    direction: 'inbound' | 'outbound';
    senderType: 'bot' | 'customer' | 'human_agent';
    content: string;
    contentType: string;
    mediaUrl: string | null;
    mediaMimeType: string | null;
    externalId: string | null;
    agentId: string | null;
    metadata: Record<string, any> | null;
    createdAt: string;
}

export interface PaginatedConversationsResponse {
    conversations: Conversation[];
    pagination: {
        page: number;
        limit: number;
        total: number;
    };
}

export interface PaginatedInteractionsResponse {
    interactions: Interaction[];
    pagination: {
        page: number;
        limit: number;
        total: number;
    };
}

export interface GetConversationsParams {
    page?: number;
    limit?: number;
    status?: string;
    source?: string;
    assignedToId?: string;
    search?: string;
}

export interface GetInteractionsParams {
    page?: number;
    limit?: number;
    before?: string;
    after?: string;
    order?: 'asc' | 'desc';
}

export interface SendMessageRequest {
    content: string;
    contentType?: string;
    mediaUrl?: string | null;
    mediaMimeType?: string | null;
    metadata?: Record<string, any> | null;
}

export const customerServiceApi = {
    getConversations: async (params?: GetConversationsParams) => {
        const response = await axiosInstance.get<PaginatedConversationsResponse>(
            '/backoffice/customer-service/conversations',
            { params }
        );
        return response.data;
    },

    getConversation: async (conversationId: string) => {
        const response = await axiosInstance.get<Conversation>(
            `/backoffice/customer-service/conversations/${conversationId}`
        );
        return response.data;
    },

    getInteractions: async (conversationId: string, params?: GetInteractionsParams) => {
        const response = await axiosInstance.get<PaginatedInteractionsResponse>(
            `/backoffice/customer-service/conversations/${conversationId}/interactions`,
            { params }
        );
        return response.data;
    },

    updateStatus: async (conversationId: string, status: string) => {
        const response = await axiosInstance.patch<Conversation>(
            `/backoffice/customer-service/conversations/${conversationId}/status`,
            { status }
        );
        return response.data;
    },

    assignConversation: async (conversationId: string, assignedToId: string) => {
        const response = await axiosInstance.post<Conversation>(
            `/backoffice/customer-service/conversations/${conversationId}/assign`,
            { assignedToId }
        );
        return response.data;
    },

    sendMessage: async (conversationId: string, data: SendMessageRequest) => {
        const response = await axiosInstance.post<Interaction>(
            `/backoffice/customer-service/conversations/${conversationId}/messages`,
            data
        );
        return response.data;
    },
};

export default customerServiceApi;
