import { api } from '@/shared/api/client'

const base = '/screening/assistant'

// Anonymous like the questionnaire. The server stores nothing from the conversation.
export const assistantApi = {
  status: (signal) => api.get(`${base}/status`, { signal, auth: false }),
  send: (body, signal) => api.post(`${base}/messages`, body, { signal, auth: false }),
}
