import axiosInstance from '../axiosInstance';

export interface HermesChatResponse {
  reply: string;
}

export const hermesChatService = {
  /**
   * Send a chat message to Hermes via the backend.
   * The server validates the x-token and injects user context automatically.
   * POST /backoffice/hermes/chat
   */
  sendMessage: async (message: string): Promise<string> => {
    const response = await axiosInstance.post('/backoffice/hermes/chat', {
      message,
    });

    return response.data.reply;
  },
};

export default hermesChatService;
