import { apiClient } from '../client';
import { ENDPOINTS } from '../endpoints';
import type { ContactListImportPreview } from '@/lib/email/lists/types';
import type {
  CreateManualListInput,
  CreateManualListRowInput,
  ManualListAppendImportInput,
  ManualListAppendResult,
  ManualListCreateResult,
  ManualListDetail,
  ManualListRow,
  ManualListSummary,
} from '@/lib/lists/types';

function buildImportFormData(
  file: File,
  payload?: ManualListAppendImportInput,
): FormData {
  const formData = new FormData();
  formData.append('file', file);

  if (payload) {
    formData.append('payload', JSON.stringify(payload));
  }

  return formData;
}

export const manualListService = {
  getAll() {
    return apiClient.get<ManualListSummary[]>(ENDPOINTS.manualLists.list);
  },

  getById(id: string) {
    return apiClient.get<ManualListDetail>(ENDPOINTS.manualLists.byId(id));
  },

  create(input: CreateManualListInput) {
    return apiClient.post<ManualListCreateResult>(
      ENDPOINTS.manualLists.create,
      input,
    );
  },

  addRow(id: string, input: CreateManualListRowInput) {
    return apiClient.post<ManualListRow>(ENDPOINTS.manualLists.rows(id), input);
  },

  previewAppendImport(id: string, file: File) {
    return apiClient.postFormData<ContactListImportPreview>(
      ENDPOINTS.manualLists.appendImportPreview(id),
      buildImportFormData(file),
    );
  },

  appendImport(id: string, file: File, input: ManualListAppendImportInput) {
    return apiClient.postFormData<ManualListAppendResult>(
      ENDPOINTS.manualLists.appendImport(id),
      buildImportFormData(file, input),
    );
  },
};
