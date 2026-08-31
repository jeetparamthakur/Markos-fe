'use client';

import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import { useCallback, useState } from 'react';
import PlatformTenantBillingDocuments from '@/components/platform/tabs/PlatformTenantBillingDocuments';
import PlatformTenantSubscriptionForm from '@/components/platform/tabs/PlatformTenantSubscriptionForm';
import { useApiQuery } from '@/hooks/api';
import type { TenantDetailResponse } from '@/lib/api/platform';
import { getTenantSubscription, type TenantSubscriptionResponse } from '@/lib/api/platform-billing';
import { ORG_MODULE_UI } from '@/lib/org-entitlements/module-ui';
import type { OrgEntitlementsSnapshot } from '@/lib/org-entitlements/types';

interface PlatformTenantSubscriptionTabProps {
  tenantId: string;
  tenant: TenantDetailResponse;
  entitlementsSnapshot: OrgEntitlementsSnapshot;
}

export default function PlatformTenantSubscriptionTab({
  tenantId,
  tenant,
  entitlementsSnapshot,
}: PlatformTenantSubscriptionTabProps) {
  const subscriptionQuery = useApiQuery(
    `platform.tenant.${tenantId}.subscription`,
    () => getTenantSubscription(tenantId),
  );

  const [subscriptionOverride, setSubscriptionOverride] =
    useState<TenantSubscriptionResponse | null>(null);

  const subscription = subscriptionOverride ?? subscriptionQuery.data;

  const handleSubscriptionSaved = useCallback(
    (next: TenantSubscriptionResponse) => {
      setSubscriptionOverride(next);
      void subscriptionQuery.refetch();
    },
    [subscriptionQuery],
  );

  if (subscriptionQuery.isLoading || !subscription) {
    return (
      <Box className="flex min-h-64 items-center justify-center">
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (subscriptionQuery.error) {
    return (
      <Alert severity="error" className="rounded-2xl">
        {subscriptionQuery.error}
      </Alert>
    );
  }

  return (
    <Stack spacing={2.5}>
      <Card className="dashboard-panel surface-panel rounded-2xl shadow-none">
        <CardContent className="px-6 py-5">
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{
              alignItems: { xs: 'flex-start', sm: 'center' },
              justifyContent: 'space-between',
            }}
          >
            <Box>
              <Typography variant="h6" className="font-bold">
                Service access
              </Typography>
              <Typography variant="body2" color="text.secondary" className="mt-1">
                Modules enabled for {tenant.name}. Edit access on the Manage Access
                tab.
              </Typography>
              <Stack
                direction="row"
                spacing={1}
                useFlexGap
                className="mt-3 flex-wrap"
              >
                {entitlementsSnapshot.enabledModules.length === 0 ? (
                  <Chip label="No modules enabled" size="small" />
                ) : (
                  entitlementsSnapshot.enabledModules.map((orgModule) => (
                    <Chip
                      key={orgModule}
                      label={ORG_MODULE_UI[orgModule].label}
                      size="small"
                      className={ORG_MODULE_UI[orgModule].accentClass}
                    />
                  ))
                )}
              </Stack>
            </Box>
            <Button
              component={Link}
              href={`/platform/tenants/${tenantId}?tab=access`}
              variant="outlined"
              endIcon={<ArrowForwardOutlinedIcon />}
              className="rounded-xl shrink-0"
            >
              Manage access
            </Button>
          </Stack>
        </CardContent>
      </Card>

      <PlatformTenantSubscriptionForm
        key={subscription.updatedAt}
        tenantId={tenantId}
        subscription={subscription}
        onSaved={handleSubscriptionSaved}
      />

      <PlatformTenantBillingDocuments
        tenantId={tenantId}
        subscription={subscription}
        onChanged={handleSubscriptionSaved}
      />
    </Stack>
  );
}
