import { apiClient } from '../client';
import { ENDPOINTS } from '../endpoints';
import type {
  CreateMailboxInput,
  MailboxStatus,
  SenderMailbox,
  UpdateMailboxInput,
} from '@/lib/email/mailbox-types';

export const mailboxService = {
  getAll() {
    return apiClient.get<SenderMailbox[]>(ENDPOINTS.mailboxes.list);
  },

  getById(id: string) {
    return apiClient.get<SenderMailbox>(ENDPOINTS.mailboxes.byId(id));
  },

  getOAuthAvailability() {
    return apiClient.get<{ google: boolean; microsoft: boolean }>(
      ENDPOINTS.mailboxes.oauthAvailability,
    );
  },

  create(input: CreateMailboxInput) {
    return apiClient.post<SenderMailbox>(ENDPOINTS.mailboxes.list, input);
  },

  update(id: string, input: UpdateMailboxInput) {
    return apiClient.patch<SenderMailbox>(ENDPOINTS.mailboxes.byId(id), input);
  },

  updateStatus(id: string, status: MailboxStatus) {
    return apiClient.patch<SenderMailbox>(ENDPOINTS.mailboxes.status(id), {
      status,
    });
  },

  delete(id: string) {
    return apiClient.delete<void>(ENDPOINTS.mailboxes.byId(id));
  },
};
