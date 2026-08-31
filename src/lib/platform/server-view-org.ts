import { cookies } from 'next/headers';
import {
  parseViewOrgCookie,
  VIEW_ORG_COOKIE_NAME,
  type ViewOrgCookie,
} from '@/lib/platform/impersonation-cookie';

export async function getServerViewOrgCookie(): Promise<ViewOrgCookie | null> {
  const cookieStore = await cookies();
  return parseViewOrgCookie(cookieStore.get(VIEW_ORG_COOKIE_NAME)?.value);
}

export async function isServerImpersonatingOrg(): Promise<boolean> {
  const viewOrg = await getServerViewOrgCookie();
  return viewOrg !== null;
}
