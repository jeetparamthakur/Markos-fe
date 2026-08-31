'use client';

import { useCallback } from 'react';
import { mailboxService } from '@/lib/api';
import type {
  CreateMailboxInput,
  MailboxStatus,
  UpdateMailboxInput,
} from '@/lib/email/mailbox-types';
import { useApiMutation, useApiQuery } from '@/hooks/api';

export function useMailbox(id: string | null) {
  return useApiQuery(
    `mailboxes.detail.${id ?? 'none'}`,
    () => mailboxService.getById(id!),
    { enabled: Boolean(id) },
  );
}

export function useUpdateMailbox() {
  const {
    mutate: updateMutate,
    isLoading: isUpdating,
    error: updateError,
  } = useApiMutation(({ id, input }: { id: string; input: UpdateMailboxInput }) =>
    mailboxService.update(id, input),
  );

  const updateMailbox = useCallback(
    async (id: string, input: UpdateMailboxInput) => updateMutate({ id, input }),
    [updateMutate],
  );

  return {
    updateMailbox,
    isUpdating,
    error: updateError,
  };
}

export function useCreateMailbox() {
  const {
    mutate: createMutate,
    isLoading: isCreating,
    error: createError,
  } = useApiMutation((input: CreateMailboxInput) => mailboxService.create(input));

  const createMailbox = useCallback(
    async (input: CreateMailboxInput) => createMutate(input),
    [createMutate],
  );

  return {
    createMailbox,
    isCreating,
    error: createError,
  };
}

export function useMailboxStatus() {
  const {
    mutate: statusMutate,
    isLoading: isUpdatingStatus,
    error: statusError,
  } = useApiMutation(({ id, status }: { id: string; status: MailboxStatus }) =>
    mailboxService.updateStatus(id, status),
  );

  const setMailboxStatus = useCallback(
    async (id: string, status: MailboxStatus) => statusMutate({ id, status }),
    [statusMutate],
  );

  return {
    setMailboxStatus,
    isUpdatingStatus,
    error: statusError,
  };
}

export function useDeleteMailbox() {
  const {
    mutate: deleteMutate,
    isLoading: isDeleting,
    error: deleteError,
  } = useApiMutation((id: string) => mailboxService.delete(id));

  const deleteMailbox = useCallback(
    async (id: string) => deleteMutate(id),
    [deleteMutate],
  );

  return {
    deleteMailbox,
    isDeleting,
    error: deleteError,
  };
}
