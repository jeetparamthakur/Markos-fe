'use client';

import { useCallback } from 'react';
import { emailCampaignService } from '@/lib/api';
import type {
  CreateEmailCampaignInput,
  EmailCampaignStatus,
  UpdateEmailCampaignInput,
} from '@/lib/email/campaigns/types';
import type { CampaignRecipientsQuery } from '@/lib/email/campaigns/recipient-types';
import type { CampaignEventsQuery } from '@/lib/email/campaigns/event-types';
import type { SyncTrackingResult } from '@/lib/email/campaigns/progress-types';
import { useApiMutation, useApiQuery } from '@/hooks/api';

export function useEmailCampaigns() {
  const {
    data,
    error: fetchError,
    isLoading,
    refetch,
  } = useApiQuery('email-campaigns.list', () => emailCampaignService.getAll());

  const {
    mutate: createMutate,
    isLoading: isCreating,
    error: createError,
  } = useApiMutation((input: CreateEmailCampaignInput) =>
    emailCampaignService.create(input),
  );

  const createCampaign = useCallback(
    async (input: CreateEmailCampaignInput) => {
      await createMutate(input);
      await refetch();
    },
    [createMutate, refetch],
  );

  const {
    mutate: updateStatusMutate,
    isLoading: isUpdatingStatus,
    error: updateStatusError,
  } = useApiMutation(
    ({ id, status }: { id: string; status: EmailCampaignStatus }) =>
      emailCampaignService.updateStatus(id, { status }),
  );

  const updateCampaignStatus = useCallback(
    async (id: string, status: EmailCampaignStatus) => {
      await updateStatusMutate({ id, status });
      await refetch();
    },
    [updateStatusMutate, refetch],
  );

  return {
    campaigns: data ?? [],
    isLoading,
    isCreating,
    isUpdatingStatus,
    error: fetchError ?? createError ?? updateStatusError,
    createCampaign,
    updateCampaignStatus,
    refetch,
  };
}

export function useUpdateEmailCampaign() {
  const {
    mutate: updateMutate,
    isLoading: isUpdating,
    error: updateError,
  } = useApiMutation(
    ({ id, input }: { id: string; input: UpdateEmailCampaignInput }) =>
      emailCampaignService.update(id, input),
  );

  const updateCampaign = useCallback(
    async (id: string, input: UpdateEmailCampaignInput) => {
      return updateMutate({ id, input });
    },
    [updateMutate],
  );

  return {
    updateCampaign,
    isUpdating,
    error: updateError,
  };
}

export function useEmailCampaign(id: string | null) {
  return useApiQuery(
    `email-campaigns.detail.${id ?? 'none'}`,
    () => emailCampaignService.getById(id!),
    { enabled: Boolean(id) },
  );
}

export function useEmailCampaignProgress(id: string | null) {
  return useApiQuery(
    `email-campaigns.progress.${id ?? 'none'}`,
    () => emailCampaignService.getProgress(id!),
    { enabled: Boolean(id), refetchIntervalMs: 15_000 },
  );
}

export function useSyncCampaignTracking() {
  return useApiMutation<void, SyncTrackingResult>(async () =>
    emailCampaignService.syncTracking(),
  );
}

export function useCampaignRecipients(
  campaignId: string | null,
  query: CampaignRecipientsQuery,
) {
  const queryKey = [
    'email-campaigns.recipients',
    campaignId ?? 'none',
    query.search ?? '',
    query.status ?? '',
    query.disposition ?? '',
    query.page ?? 1,
    query.limit ?? 25,
  ].join('.');

  return useApiQuery(
    queryKey,
    () => emailCampaignService.getRecipients(campaignId!, query),
    { enabled: Boolean(campaignId) },
  );
}

export function useCampaignEvents(
  campaignId: string | null,
  query: CampaignEventsQuery,
) {
  const queryKey = [
    'email-campaigns.events',
    campaignId ?? 'none',
    query.search ?? '',
    query.eventType ?? '',
    query.recipientId ?? '',
    query.stepOrder ?? '',
    query.page ?? 1,
    query.limit ?? 50,
  ].join('.');

  return useApiQuery(
    queryKey,
    () => emailCampaignService.getEvents(campaignId!, query),
    { enabled: Boolean(campaignId), refetchIntervalMs: 30_000 },
  );
}

export function useCampaignRecipientEvents(
  campaignId: string | null,
  recipientId: string | null,
) {
  return useApiQuery(
    `email-campaigns.recipient-events.${campaignId ?? 'none'}.${recipientId ?? 'none'}`,
    () =>
      emailCampaignService.getRecipientEvents(campaignId!, recipientId!, 1, 100),
    { enabled: Boolean(campaignId && recipientId) },
  );
}

export function useDeleteEmailCampaign() {
  const {
    mutate: deleteMutate,
    isLoading: isDeleting,
    error: deleteError,
  } = useApiMutation((id: string) => emailCampaignService.delete(id));

  const deleteCampaign = useCallback(async (id: string) => {
    await deleteMutate(id);
  }, [deleteMutate]);

  return {
    deleteCampaign,
    isDeleting,
    error: deleteError,
  };
}
