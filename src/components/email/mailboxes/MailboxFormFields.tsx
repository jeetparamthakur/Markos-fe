'use client';

import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import LocalFireDepartmentOutlinedIcon from '@mui/icons-material/LocalFireDepartmentOutlined';
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Controller, useFormContext, useWatch } from 'react-hook-form';
import MailboxFormSection from '@/components/email/mailboxes/MailboxFormSection';
import MailboxProviderPicker from '@/components/email/mailboxes/MailboxProviderPicker';
import AppPasswordSegmentInput from '@/components/ui/AppPasswordSegmentInput';
import FormPasswordField from '@/components/ui/FormPasswordField';
import FormTextField from '@/components/ui/FormTextField';
import { DAILY_SEND_LIMIT_PRESETS } from '@/lib/email/mailbox-providers';
import { startMailboxOAuth } from '@/lib/email/mailbox-oauth';
import type { SenderMailbox } from '@/lib/email/mailbox-types';
import type { MailboxFormValues } from '@/lib/schemas/mailbox';
import { useOrgSlug } from '@/contexts/org-slug';
import { useApiQuery } from '@/hooks/api';
import { useOrgFeature } from '@/hooks/useOrgFeature';
import { mailboxService } from '@/lib/api';

interface MailboxFormFieldsProps {
  isSaving: boolean;
  mode?: 'create' | 'edit';
  showCredentials?: boolean;
  connectedMailbox?: SenderMailbox | null;
  credentialsOnly?: boolean;
}

const APP_PASSWORD_HELP: Record<'gmail' | 'outlook', string> = {
  gmail:
    'Google Account → Security → 2-Step Verification → App passwords → create one for Mail.',
  outlook:
    'Microsoft Account → Security → Advanced security → App passwords → create one.',
};

const PASSWORD_HELP: Record<'gmail' | 'outlook', string> = {
  gmail: 'Same password you use to sign in to Gmail.',
  outlook: 'Same password you use to sign in to Outlook.',
};

export default function MailboxFormFields({
  isSaving,
  mode = 'create',
  showCredentials = true,
  connectedMailbox = null,
  credentialsOnly = false,
}: MailboxFormFieldsProps) {
  const { control, setValue } = useFormContext<MailboxFormValues>();
  const orgSlug = useOrgSlug();
  const deliverabilityFeatureEnabled = useOrgFeature('email.deliverability');
  const provider = useWatch({ control, name: 'provider' });
  const email = useWatch({ control, name: 'email' });
  const usesTwoFactor = useWatch({ control, name: 'usesTwoFactor' });
  const dailySendLimit = useWatch({ control, name: 'dailySendLimit' });
  const oauthToken = useWatch({ control, name: 'oauthToken' });
  const isCreateMode = mode === 'create';
  const isConnectedEdit =
    mode === 'edit' &&
    Boolean(connectedMailbox?.config.syncStatus === 'connected' ||
      connectedMailbox?.config.providerLabel);
  const shouldShowCredentials = isCreateMode || showCredentials;
  const oauthSignInAvailableForEdit =
    mode === 'edit' &&
    showCredentials &&
    (provider === 'gmail' || provider === 'outlook') &&
    connectedMailbox?.config.authMethod === 'oauth';

  const { data: oauthAvailability } = useApiQuery(
    'mailboxes.oauthAvailability',
    () => mailboxService.getOAuthAvailability(),
    {
      enabled:
        (isCreateMode || oauthSignInAvailableForEdit) &&
        (provider === 'gmail' || provider === 'outlook'),
    },
  );

  const isEmailProvider = provider === 'gmail' || provider === 'outlook';
  const isOAuthConnected = Boolean(oauthToken?.trim());
  const oauthSignInAvailable =
    provider === 'gmail'
      ? Boolean(oauthAvailability?.google)
      : provider === 'outlook'
        ? Boolean(oauthAvailability?.microsoft)
        : false;

  function handleProviderChange(nextProvider: MailboxFormValues['provider']) {
    setValue('apiKey', '');
    setValue('appPassword', '');
    setValue('oauthToken', '');
    setValue('usesTwoFactor', false);
    setValue('smtpHost', '');
    setValue('smtpPort', nextProvider === 'smtp' ? '587' : '');
    setValue('smtpUser', '');
    setValue('smtpPassword', '');
    setValue('smtpSecure', false);

    if (nextProvider !== 'gmail' && nextProvider !== 'outlook') {
      setValue('email', email ?? '');
    }
  }

  const passwordLabel =
    mode === 'edit'
      ? usesTwoFactor
        ? 'App password (leave blank to keep current)'
        : 'Password (leave blank to keep current)'
      : usesTwoFactor
        ? 'App password'
        : 'Password';

  return (
    <Stack spacing={3.5} className="pt-1">
      {!credentialsOnly ? (
        <>
          <MailboxFormSection
            title="Provider"
            description={
              isCreateMode
                ? 'Choose where this mailbox sends from. Connect with your email and password, or Google/Microsoft sign-in when available.'
                : 'Provider cannot be changed after the mailbox is created.'
            }
          >
            {isCreateMode ? (
              <Controller
                name="provider"
                control={control}
                render={({ field }) => (
                  <MailboxProviderPicker
                    value={field.value}
                    disabled={isSaving}
                    onChange={(nextProvider) => {
                      field.onChange(nextProvider);
                      handleProviderChange(nextProvider);
                    }}
                  />
                )}
              />
            ) : (
              <Controller
                name="provider"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth disabled>
                    <InputLabel id="mailbox-provider-label">Provider</InputLabel>
                    <Select
                      {...field}
                      labelId="mailbox-provider-label"
                      label="Provider"
                      className="rounded-xl"
                    >
                      <MenuItem value="brevo">Brevo</MenuItem>
                      <MenuItem value="gmail">Gmail</MenuItem>
                      <MenuItem value="outlook">Outlook</MenuItem>
                      <MenuItem value="smtp">Custom SMTP</MenuItem>
                    </Select>
                  </FormControl>
                )}
              />
            )}
          </MailboxFormSection>
        </>
      ) : null}

      {shouldShowCredentials ? (
        <MailboxFormSection
          title={credentialsOnly ? 'Update credentials' : 'Connection'}
          description={
            isEmailProvider && !isOAuthConnected
              ? isConnectedEdit
                ? 'Enter new credentials to reconnect this mailbox.'
                : 'Enter the sender email and its password. Any Gmail or Outlook address your team sends from can be added here.'
              : 'We verify credentials before saving.'
          }
        >
          {isConnectedEdit && !isOAuthConnected && mode === 'edit' ? (
            <Box className="mailbox-form-callout">
              <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                <CheckCircleOutlinedIcon fontSize="small" className="text-primary" />
                <Stack spacing={0.25} className="min-w-0 flex-1">
                  <Typography variant="body2" className="font-semibold">
                    Currently connected
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {connectedMailbox?.config.providerLabel ??
                      'Leave password blank on Settings to keep your stored credentials.'}
                  </Typography>
                </Stack>
              </Stack>
            </Box>
          ) : null}
        {provider === 'brevo' ? (
          <Stack spacing={0.5}>
            <FormTextField
              name="apiKey"
              control={control}
              label={
                mode === 'edit'
                  ? 'Brevo API key (leave blank to keep current)'
                  : 'Brevo API key'
              }
              type="password"
              autoComplete="off"
              disabled={isSaving}
            />
            <Typography variant="caption" color="text.secondary">
              Brevo → SMTP &amp; API → API keys
            </Typography>
          </Stack>
        ) : null}

        {isEmailProvider ? (
          <Stack spacing={2}>
            <FormTextField
              name="email"
              control={control}
              label="Email address"
              autoComplete="email"
              disabled={isSaving || (isCreateMode && isOAuthConnected)}
            />

            {!isOAuthConnected ? (
              <>
                <Box className="mailbox-form-callout">
                  <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start' }}>
                    <InfoOutlinedIcon fontSize="small" className="mt-0.5 text-primary" />
                    <Stack spacing={1} className="min-w-0 flex-1">
                      <Controller
                        name="usesTwoFactor"
                        control={control}
                        render={({ field }) => (
                          <FormControlLabel
                            className="mx-0 items-start"
                            control={
                              <Switch
                                checked={Boolean(field.value)}
                                onChange={(event) => {
                                  field.onChange(event.target.checked);
                                  setValue('appPassword', '');
                                }}
                                disabled={isSaving}
                                className="mt-0.5"
                              />
                            }
                            label={
                              <Stack spacing={0.25}>
                                <Typography variant="body2" className="font-semibold">
                                  2-Step Verification is enabled
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  Turn this on if your account requires an app password
                                  instead of your regular login password.
                                </Typography>
                              </Stack>
                            }
                          />
                        )}
                      />
                    </Stack>
                  </Stack>
                </Box>

                <Controller
                  name="appPassword"
                  control={control}
                  render={({ field, fieldState }) =>
                    usesTwoFactor ? (
                      <Stack spacing={1}>
                        <AppPasswordSegmentInput
                          value={field.value ?? ''}
                          onChange={field.onChange}
                          disabled={isSaving}
                          error={Boolean(fieldState.error)}
                          helperText={fieldState.error?.message}
                          label={passwordLabel}
                        />
                        <Typography variant="caption" color="text.secondary">
                          {APP_PASSWORD_HELP[provider]}
                        </Typography>
                      </Stack>
                    ) : (
                      <Stack spacing={0.5}>
                        <FormPasswordField
                          label={passwordLabel}
                          value={field.value ?? ''}
                          onChange={field.onChange}
                          autoComplete="current-password"
                          disabled={isSaving}
                          error={Boolean(fieldState.error)}
                          helperText={fieldState.error?.message}
                        />
                        <Typography variant="caption" color="text.secondary">
                          {PASSWORD_HELP[provider]}
                        </Typography>
                      </Stack>
                    )
                  }
                />
              </>
            ) : null}

            {isCreateMode && oauthSignInAvailable ? (
              <>
                <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                  <Divider className="flex-1" />
                  <Typography variant="caption" color="text.secondary">
                    or sign in with {provider === 'gmail' ? 'Google' : 'Microsoft'}
                  </Typography>
                  <Divider className="flex-1" />
                </Stack>

                <Button
                  variant="outlined"
                  size="large"
                  disabled={isSaving || isOAuthConnected}
                  onClick={() => startMailboxOAuth(provider, orgSlug)}
                  className="rounded-2xl border-neutral-300 py-3 font-semibold normal-case"
                >
                  {provider === 'gmail'
                    ? 'Connect with Google'
                    : 'Connect with Microsoft'}
                </Button>
              </>
            ) : null}

            {oauthSignInAvailableForEdit && oauthSignInAvailable ? (
              <Button
                variant="outlined"
                size="large"
                disabled={isSaving || isOAuthConnected}
                onClick={() => {
                  if (connectedMailbox?.id) {
                    sessionStorage.setItem(
                      'mailbox-oauth-reconnect-id',
                      connectedMailbox.id,
                    );
                  }
                  startMailboxOAuth(provider, orgSlug);
                }}
                className="rounded-2xl border-neutral-300 py-3 font-semibold normal-case"
              >
                {provider === 'gmail'
                  ? 'Reconnect with Google'
                  : 'Reconnect with Microsoft'}
              </Button>
            ) : null}

            {isCreateMode && isOAuthConnected ? (
              <Box className="mailbox-form-callout">
                <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                  <CheckCircleOutlinedIcon fontSize="small" className="text-primary" />
                  <Stack spacing={0.25} className="min-w-0 flex-1">
                    <Typography variant="body2" className="font-semibold">
                      {provider === 'gmail' ? 'Google' : 'Microsoft'} account connected
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {email?.trim()
                        ? `Signed in as ${email.trim()}`
                        : 'Complete the form below and add the mailbox.'}
                    </Typography>
                  </Stack>
                  <Button
                    size="small"
                    disabled={isSaving}
                    onClick={() => {
                      setValue('oauthToken', '');
                      setValue('appPassword', '');
                    }}
                    className="shrink-0 normal-case"
                  >
                    Disconnect
                  </Button>
                </Stack>
              </Box>
            ) : null}
          </Stack>
        ) : null}

        {provider === 'smtp' ? (
          <Stack spacing={2}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <Box className="min-w-0 flex-[2]">
                <FormTextField
                  name="smtpHost"
                  control={control}
                  label="SMTP host"
                  autoComplete="off"
                  disabled={isSaving}
                />
              </Box>
              <Box className="min-w-0 flex-1">
                <FormTextField
                  name="smtpPort"
                  control={control}
                  label="Port"
                  type="number"
                  autoComplete="off"
                  disabled={isSaving}
                />
              </Box>
            </Stack>
            <FormTextField
              name="smtpUser"
              control={control}
              label="SMTP username"
              autoComplete="off"
              disabled={isSaving}
            />
            <FormTextField
              name="smtpPassword"
              control={control}
              label={
                mode === 'edit'
                  ? 'SMTP password (leave blank to keep current)'
                  : 'SMTP password'
              }
              type="password"
              autoComplete="off"
              disabled={isSaving}
            />
            <Controller
              name="smtpSecure"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Switch
                      checked={Boolean(field.value)}
                      onChange={field.onChange}
                      disabled={isSaving}
                    />
                  }
                  label="Use TLS/SSL (port 465)"
                />
              )}
            />
          </Stack>
        ) : null}
      </MailboxFormSection>
      ) : isConnectedEdit && mode === 'edit' && !credentialsOnly ? (
        <Box className="mailbox-form-callout">
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <CheckCircleOutlinedIcon fontSize="small" className="text-primary" />
            <Stack spacing={0.25} className="min-w-0 flex-1">
              <Typography variant="body2" className="font-semibold">
                Connection active
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {connectedMailbox?.config.providerLabel ??
                  'Credentials are stored securely. Update them from the Connection tab.'}
              </Typography>
            </Stack>
          </Stack>
        </Box>
      ) : null}

      {!credentialsOnly ? (
        <>
      <MailboxFormSection
        title="Sender identity"
        description="How this mailbox appears in campaigns and your team list."
      >
        <FormTextField
          name="displayName"
          control={control}
          label="Display name"
          autoComplete="off"
          disabled={isSaving}
        />

        {!isEmailProvider ? (
          <FormTextField
            name="email"
            control={control}
            label="Email address"
            autoComplete="off"
            disabled={isSaving}
          />
        ) : null}

        <FormTextField
          name="fromName"
          control={control}
          label="From name"
          autoComplete="off"
          disabled={isSaving}
        />
      </MailboxFormSection>

      <MailboxFormSection
        title="Sending limits"
        description="Control daily volume and optional warmup for this mailbox."
      >
        <Stack spacing={1.25}>
          <Typography variant="body2" color="text.secondary">
            Daily send limit
          </Typography>
          <Stack direction="row" spacing={1} className="flex-wrap">
            {DAILY_SEND_LIMIT_PRESETS.map((preset) => {
              const selected = dailySendLimit === String(preset);

              return (
                <Chip
                  key={preset}
                  label={`${preset}/day`}
                  clickable={!isSaving}
                  color={selected ? 'primary' : 'default'}
                  variant={selected ? 'filled' : 'outlined'}
                  onClick={() => setValue('dailySendLimit', String(preset))}
                  className="rounded-xl font-semibold"
                />
              );
            })}
          </Stack>
          <Controller
            name="dailySendLimit"
            control={control}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label="Custom daily limit"
                type="number"
                fullWidth
                disabled={isSaving}
                error={Boolean(fieldState.error)}
                helperText={
                  fieldState.error?.message ??
                  'Recommended: start low and increase as deliverability improves.'
                }
                slotProps={{
                  htmlInput: { min: 1, max: 10000 },
                }}
                className="rounded-xl"
              />
            )}
          />
        </Stack>

        <Box className="mailbox-form-callout">
          <Controller
            name="warmupEnabled"
            control={control}
            render={({ field }) => (
              <FormControlLabel
                className="mx-0 w-full items-start"
                control={
                  <Switch
                    checked={field.value}
                    onChange={field.onChange}
                    disabled={isSaving}
                    className="mt-0.5"
                  />
                }
                label={
                  <Stack direction="row" spacing={1.25} sx={{ alignItems: 'flex-start' }}>
                    <LocalFireDepartmentOutlinedIcon
                      fontSize="small"
                      className="mt-0.5 text-primary"
                    />
                    <Stack spacing={0.25}>
                      <Typography variant="body2" className="font-semibold">
                        Enable email warmup
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Gradually increases send volume to protect inbox reputation on
                        new mailboxes.
                      </Typography>
                    </Stack>
                  </Stack>
                }
              />
            )}
          />
        </Box>

        {deliverabilityFeatureEnabled ? (
          <Box className="mailbox-form-callout">
            <Controller
              name="deliverabilityEnabled"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  className="mx-0 w-full items-start"
                  control={
                    <Switch
                      checked={field.value}
                      onChange={field.onChange}
                      disabled={isSaving}
                      className="mt-0.5"
                    />
                  }
                  label={
                    <Stack direction="row" spacing={1.25} sx={{ alignItems: 'flex-start' }}>
                      <MarkEmailReadOutlinedIcon
                        fontSize="small"
                        className="mt-0.5 text-primary"
                      />
                      <Stack spacing={0.25}>
                        <Typography variant="body2" className="font-semibold">
                          Enable deliverability monitoring
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Monitor and protect inbox reputation for this sender.
                        </Typography>
                      </Stack>
                    </Stack>
                  }
                />
              )}
            />
          </Box>
        ) : null}
      </MailboxFormSection>
        </>
      ) : null}
    </Stack>
  );
}

export const mailboxFormDefaultValues: MailboxFormValues = {
  provider: 'gmail',
  email: '',
  displayName: '',
  fromName: '',
  dailySendLimit: '50',
  warmupEnabled: false,
  deliverabilityEnabled: false,
  usesTwoFactor: false,
  apiKey: '',
  appPassword: '',
  oauthToken: '',
  smtpHost: '',
  smtpPort: '587',
  smtpUser: '',
  smtpPassword: '',
  smtpSecure: false,
};
