'use client';

import { useCallback } from 'react';
import { emailExcludedService } from '@/lib/api/services/email-excluded.service';
import { useApiMutation, useApiQuery } from '@/hooks/api';

export function useEmailExcluded() {
  const { data, error, isLoading, refetch } = useApiQuery(
    'email-excluded.list',
    () => emailExcludedService.getAll(),
  );

  const { mutate: removeMutate, isLoading: isRemoving } = useApiMutation(
    (id: string) => emailExcludedService.remove(id),
  );

  const removeAddress = useCallback(
    async (id: string) => {
      await removeMutate(id);
      await refetch();
    },
    [removeMutate, refetch],
  );

  return {
    addresses: data ?? [],
    isLoading,
    isRemoving,
    error,
    refetch,
    removeAddress,
  };
}
