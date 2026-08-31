'use client';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useRouter } from 'next/navigation';
import DataTable from '@/components/data-table/DataTable';
import type { TenantListItem } from '@/lib/api/platform';
import PlatformPageHeader from './PlatformPageHeader';
import { useTenantsRegistry } from './TenantsTable';

interface PlatformOrganizationsContentProps {
  initialTenants: TenantListItem[];
  initialErrorMessage: string | null;
}

function formatPlatformDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

function statusChip(status: TenantListItem['status']) {
  if (status === 'suspended') {
    return <Chip label="Suspended" size="small" color="warning" />;
  }

  return <Chip label="Active" size="small" color="success" />;
}

export default function PlatformOrganizationsContent({
  initialTenants,
  initialErrorMessage,
}: PlatformOrganizationsContentProps) {
  const router = useRouter();
  const { tenants, loadState, errorMessage, loadTenants } = useTenantsRegistry(
    initialTenants,
    initialErrorMessage,
  );

  return (
    <Box className="platform-chrome dashboard-chrome-x w-full">
      <Stack spacing={3}>
        <PlatformPageHeader
          overline="Platform administration"
          title="Organizations"
          description="Browse registered organizations. Select a row to view details, manage access, and subscription settings."
        />

        {loadState === 'error' && errorMessage ? (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={() => void loadTenants()}>
                Retry
              </Button>
            }
          >
            {errorMessage}
          </Alert>
        ) : null}

        <Card className="dashboard-panel surface-panel rounded-2xl shadow-none">
          <CardContent className="p-0 md:p-2">
            <DataTable<TenantListItem>
              tableId="platform-organizations"
              rows={tenants}
              getRowId={(row) => row.id}
              excludeFields={['id', 'slug']}
              isLoading={loadState === 'loading'}
              emptyMessage="No organizations yet. Tenants will appear here after signup."
              searchPlaceholder="Search organizations..."
              onRowClick={(row) => router.push(`/platform/tenants/${row.id}`)}
              columnOverrides={{
                name: {
                  label: 'Organization',
                  render: (row) => (
                    <Stack spacing={0.25}>
                      <Typography variant="body2" className="font-semibold text-foreground">
                        {row.name}
                      </Typography>
                      <Typography variant="caption" className="text-muted">
                        /{row.slug}
                      </Typography>
                    </Stack>
                  ),
                },
                memberCount: {
                  label: 'Members',
                  render: (row) => (
                    <Typography variant="body2" className="text-muted">
                      {row.memberCount}
                    </Typography>
                  ),
                },
                createdAt: {
                  label: 'Registered',
                  render: (row) => (
                    <Typography variant="body2" className="text-muted">
                      {formatPlatformDate(row.createdAt)}
                    </Typography>
                  ),
                },
                status: {
                  label: 'Status',
                  render: (row) => statusChip(row.status),
                },
              }}
            />
          </CardContent>
        </Card>
      </Stack>
    </Box>
  );
}
