import { cookies } from 'next/headers';
import { env } from '@/config/env';
import type { AuthUser } from '@/lib/api/auth';
import {
  parseViewOrgCookie,
  VIEW_ORG_COOKIE_NAME,
} from '@/lib/platform/impersonation-cookie';

export async function getSession(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('access_token')?.value;

  if (!token) {
    return null;
  }

  const viewOrg = parseViewOrgCookie(
    cookieStore.get(VIEW_ORG_COOKIE_NAME)?.value,
  );

  try {
    const response = await fetch(`${env.backendInternalUrl}/auth/me`, {
      headers: {
        Cookie: `access_token=${token}`,
        ...(viewOrg
          ? { 'x-organization-id': viewOrg.organizationId }
          : {}),
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      return null;
    }

    return response.json() as Promise<AuthUser>;
  } catch {
    return null;
  }
}
