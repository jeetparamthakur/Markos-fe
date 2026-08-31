'use client';

import AddIcon from '@mui/icons-material/Add';
import Button from '@mui/material/Button';
import { useRouter } from 'next/navigation';
import CampaignsContent from '@/components/email/campaigns/CampaignsContent';
import EmailHubShell from '@/components/email/EmailHubShell';
import { useOrgPath } from '@/hooks/useOrgPath';

export default function CampaignsPage() {
  const router = useRouter();
  const toOrgPath = useOrgPath();

  return (
    <EmailHubShell
      actions={
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => router.push(toOrgPath('/email/campaigns/new'))}
          className="shrink-0 rounded-2xl px-5 py-2.5 shadow-primary-soft"
        >
          Create campaign
        </Button>
      }
    >
      <CampaignsContent />
    </EmailHubShell>
  );
}
