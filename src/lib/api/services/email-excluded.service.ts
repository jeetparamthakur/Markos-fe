import { apiClient } from '../client';
import { ENDPOINTS } from '../endpoints';

export interface EmailExcludedAddress {
  id: string;
  email: string;
  reason: string;
  sourceCampaignId: string | null;
  createdAt: string;
}

export const emailExcludedService = {
  getAll() {
    return apiClient.get<EmailExcludedAddress[]>(ENDPOINTS.emailExcluded.list);
  },

  remove(id: string) {
    return apiClient.delete<void>(ENDPOINTS.emailExcluded.byId(id));
  },
};
