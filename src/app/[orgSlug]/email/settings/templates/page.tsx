import EmailHubShell from '@/components/email/EmailHubShell';
import EmailTemplateListContent from '@/components/email/settings/EmailTemplateListContent';

export default function EmailTemplatesSettingsPage() {
  return (
    <EmailHubShell>
      <EmailTemplateListContent />
    </EmailHubShell>
  );
}
