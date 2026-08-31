'use client';

import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import { useOrgPath } from '@/hooks/useOrgPath';
import { ORG_MODULE_UI } from '@/lib/org-entitlements/module-ui';
import type { OrgModule } from '@/lib/org-entitlements/types';

interface FeatureDisabledStateProps {
  module: OrgModule;
  featureLabel?: string;
}

export default function FeatureDisabledState({
  module,
  featureLabel,
}: FeatureDisabledStateProps) {
  const toOrgPath = useOrgPath();
  const moduleMeta = ORG_MODULE_UI[module];
  const ModuleIcon = moduleMeta.icon;

  const title = featureLabel
    ? `${featureLabel} is not enabled`
    : `${moduleMeta.label} is not enabled`;

  const description = featureLabel
    ? `${featureLabel} is not enabled for this organization. Contact your platform administrator to request access.`
    : `The ${moduleMeta.label} module is not enabled for this organization. Contact your platform administrator to request access.`;

  return (
    <Box className="flex min-h-[420px] items-center justify-center px-4 py-16">
      <Box className="dashboard-panel surface-panel w-full max-w-lg rounded-3xl px-8 py-10 text-center">
        <Box
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${moduleMeta.accentClass}`}
        >
          <ModuleIcon fontSize="small" />
        </Box>

        <Box className="mx-auto mt-5 flex h-10 w-10 items-center justify-center rounded-full bg-muted">
          <LockOutlinedIcon fontSize="small" className="text-muted-foreground" />
        </Box>

        <Typography variant="h5" className="mt-5 font-semibold text-foreground">
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary" className="mt-3 leading-relaxed">
          {description}
        </Typography>

        <Button
          component={Link}
          href={toOrgPath('/')}
          variant="outlined"
          className="mt-6 rounded-2xl"
        >
          Back to dashboard
        </Button>
      </Box>
    </Box>
  );
}
