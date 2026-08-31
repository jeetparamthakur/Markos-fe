'use client';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import SettingsMenuItem from '@/components/settings/SettingsMenuItem';
import SettingsSubPageHeader from '@/components/settings/SettingsSubPageHeader';
import { allEmailSettingsNavItems } from '@/lib/email/settings-navigation';

export default function EmailSettingsContent() {
  return (
    <Stack spacing={3}>
      <SettingsSubPageHeader
        overline="Email"
        title="Email Configuration"
        description="Configure campaign types, brands, regions, and reusable email templates used when creating outreach campaigns."
        parentBack={{ href: '/email/campaigns', label: 'Email' }}
        showPlatformBackLink={false}
      />

      <Card className="dashboard-panel surface-panel rounded-2xl shadow-none">
        <CardContent className="p-5 md:p-6">
          <Box className="mb-4">
            <Typography
              variant="overline"
              className="font-semibold tracking-[0.14em] text-primary"
            >
              Campaign configuration
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              className="mt-1 leading-relaxed"
            >
              Manage dropdown options available in the campaign creation wizard.
            </Typography>
          </Box>

          <Box className="flex flex-col gap-3">
            {allEmailSettingsNavItems.map((item) => (
              <SettingsMenuItem
                key={item.href}
                href={item.href}
                label={item.label}
                description={item.description}
                icon={item.icon}
              />
            ))}
          </Box>
        </CardContent>
      </Card>
    </Stack>
  );
}
