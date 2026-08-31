'use client';

import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import Button from '@mui/material/Button';
import DataTable from '@/components/data-table/DataTable';
import { useEmailExcluded } from '@/hooks/useEmailExcluded';
import { useOrgPath } from '@/hooks/useOrgPath';
import type { EmailExcludedAddress } from '@/lib/api/services/email-excluded.service';

interface ExcludedRow extends Record<string, unknown> {
  id: string;
  email: string;
  reason: string;
  sourceCampaignId: string | null;
  createdAt: string;
}

function toRow(address: EmailExcludedAddress): ExcludedRow {
  return {
    id: address.id,
    email: address.email,
    reason: address.reason,
    sourceCampaignId: address.sourceCampaignId,
    createdAt: address.createdAt,
  };
}

export default function GlobalSuppressionsPanel() {
  const toOrgPath = useOrgPath();
  const { addresses, isLoading, isRemoving, removeAddress } = useEmailExcluded();

  return (
    <>
      <Typography variant="body2" color="text.secondary" className="mb-4">
        Bounced and suppressed addresses are blocked from future campaign sends
        across your organization.
      </Typography>

      <DataTable<ExcludedRow>
        tableId="email-excluded"
        rows={addresses.map(toRow)}
        getRowId={(row) => row.id}
        isLoading={isLoading}
        excludeFields={['id']}
        columnOverrides={{
          email: { label: 'Email' },
          reason: { label: 'Reason' },
          sourceCampaignId: {
            label: 'Campaign',
            render: (row) =>
              row.sourceCampaignId ? (
                <Button
                  component={Link}
                  href={toOrgPath(`/email/campaigns/${row.sourceCampaignId}`)}
                  size="small"
                  className="normal-case"
                >
                  View campaign
                </Button>
              ) : (
                '—'
              ),
          },
          createdAt: {
            label: 'Added',
            render: (row) =>
              new Date(row.createdAt).toLocaleString(undefined, {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              }),
          },
        }}
        rowActions={(row) => (
          <IconButton
            aria-label={`Remove ${row.email} from excluded list`}
            disabled={isRemoving}
            onClick={() => removeAddress(row.id)}
            size="small"
          >
            <DeleteOutlineOutlinedIcon fontSize="small" />
          </IconButton>
        )}
        emptyMessage="No excluded addresses yet"
        noResultsMessage="No excluded addresses match your search."
        enableSearch
        enablePagination
        defaultPageSize={25}
      />
    </>
  );
}
