'use client';

import { usePathname } from 'next/navigation';
import FeatureDisabledState from '@/components/entitlements/FeatureDisabledState';
import { useSession } from '@/hooks/useAuth';
import { getOrgSlugFromPathname, stripOrgPrefix } from '@/lib/org-path';
import {
  getFeatureForNavHref,
  ORG_FEATURE_DEFINITIONS,
  type OrgFeatureKey,
} from '@/lib/org-entitlements/types';
import { isOrgModuleEnabled } from '@/lib/workspace-navigation';

interface OrgRouteAccessGateProps {
  children: React.ReactNode;
}

function isFeatureEnabled(
  featureKey: OrgFeatureKey,
  enabledFeatures: Partial<Record<OrgFeatureKey, boolean>> | undefined,
): boolean {
  if (!enabledFeatures) {
    return false;
  }

  return Boolean(enabledFeatures[featureKey]);
}

export default function OrgRouteAccessGate({ children }: OrgRouteAccessGateProps) {
  const pathname = usePathname();
  const { data: session, isLoading } = useSession();

  if (isLoading) {
    return children;
  }

  const orgSlug = getOrgSlugFromPathname(pathname);
  const relativePath = orgSlug ? stripOrgPrefix(pathname, orgSlug) : pathname;

  if (relativePath === '/') {
    return children;
  }

  const featureKey = getFeatureForNavHref(relativePath);

  if (!featureKey) {
    return children;
  }

  const definition = ORG_FEATURE_DEFINITIONS[featureKey];
  const enabledModules = session?.organization?.enabledModules;
  const enabledFeatures = session?.organization?.enabledFeatures;

  if (!isOrgModuleEnabled(definition.module, enabledModules)) {
    return (
      <FeatureDisabledState
        module={definition.module}
        featureLabel={definition.kind === 'area' ? definition.label : undefined}
      />
    );
  }

  if (!isFeatureEnabled(featureKey, enabledFeatures)) {
    return (
      <FeatureDisabledState module={definition.module} featureLabel={definition.label} />
    );
  }

  return children;
}
