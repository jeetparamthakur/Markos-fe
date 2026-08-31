'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import { useImpersonation } from '@/contexts/impersonation';
import { authService } from '@/lib/api';
import {
  invalidateQueriesByPrefix,
  useApiAction,
  useApiQuery,
} from '@/hooks/api';
import { getViewOrgCookieFromDocument } from '@/lib/platform/impersonation-cookie';

function resolveSessionScopeKey(
  impersonatedOrganizationId: string | undefined,
): string {
  const viewOrg = getViewOrgCookieFromDocument();
  return impersonatedOrganizationId ?? viewOrg?.organizationId ?? 'platform';
}

export function useSessionQueryKey(): string {
  const { organization: impersonatedOrganization } = useImpersonation();
  const scopeKey = useMemo(
    () => resolveSessionScopeKey(impersonatedOrganization?.organizationId),
    [impersonatedOrganization?.organizationId],
  );

  return `auth.session.${scopeKey}`;
}

export function useSession() {
  const queryKey = useSessionQueryKey();
  return useApiQuery(queryKey, () => authService.getSession());
}

/** Stable cache key segment so org-scoped data refetches when the active org changes. */
export function useOrgScopeKey(): string {
  const { data: session } = useSession();
  const { organization: impersonatedOrganization } = useImpersonation();

  return (
    impersonatedOrganization?.organizationId ??
    session?.organizationId ??
    session?.organization?.id ??
    'none'
  );
}

export function useLogout() {
  const router = useRouter();
  const { execute: logoutRequest, isLoading, error, reset } = useApiAction(() =>
    authService.logout(),
  );

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } finally {
      invalidateQueriesByPrefix('auth.session');
      router.push('/login');
      router.refresh();
    }
  }, [logoutRequest, router]);

  return { logout, isLoading, error, reset };
}
