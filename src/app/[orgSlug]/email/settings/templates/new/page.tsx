import EmailHubShell from '@/components/email/EmailHubShell';
import EmailTemplateFormContent from '@/components/email/settings/EmailTemplateFormContent';

export default function CreateEmailTemplatePage() {
  return (
    <EmailHubShell>
      <EmailTemplateFormContent mode="create" />
    </EmailHubShell>
  );
}
