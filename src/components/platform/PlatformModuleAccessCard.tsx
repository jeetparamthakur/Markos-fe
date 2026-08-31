'use client';

import ExpandMoreOutlinedIcon from '@mui/icons-material/ExpandMoreOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonGroup from '@mui/material/ButtonGroup';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import PlatformAreaToggleGrid from '@/components/platform/PlatformAreaToggleGrid';
import { countModuleAreas } from '@/lib/org-entitlements/feature-ui';
import {
  formatLimitUsage,
  limitUsagePercent,
  ORG_MODULE_UI,
} from '@/lib/org-entitlements/module-ui';
import {
  getAreasForModule,
  getCapabilitiesForModule,
  getLimitsForModule,
  ORG_FEATURE_DEFINITIONS,
  type OrgEntitlementsSnapshot,
  type OrgFeatureKey,
  type OrgLimitKey,
  type OrgLimitValue,
  type OrgModule,
} from '@/lib/org-entitlements/types';

function LimitCapRow({
  label,
  used,
  value,
  unlimited,
  disabled,
  onUnlimitedChange,
  onValueChange,
}: {
  label: string;
  used: number;
  value: number | null;
  unlimited: boolean;
  disabled: boolean;
  onUnlimitedChange: (unlimited: boolean) => void;
  onValueChange: (value: number | null) => void;
}) {
  const previewCap = unlimited ? null : value;
  const progressValue = limitUsagePercent(used, previewCap);
  const isNearLimit =
    previewCap != null && previewCap > 0 && used / previewCap >= 0.85;

  return (
    <Box
      className={`rounded-xl bg-background/80 px-4 py-4 transition-opacity ${
        disabled ? 'pointer-events-none opacity-45' : ''
      }`}
    >
      <Stack spacing={2}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          className="items-start sm:items-center sm:justify-between"
        >
          <Box className="min-w-0 flex-1">
            <Typography variant="body2" className="font-semibold text-foreground">
              {label}
            </Typography>
            <Typography variant="caption" color="text.secondary" className="mt-0.5 block">
              {formatLimitUsage(used, previewCap)}
            </Typography>
          </Box>

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            className="w-full items-stretch sm:w-auto sm:items-center"
          >
            <FormControlLabel
              control={
                <Switch
                  size="small"
                  checked={unlimited}
                  disabled={disabled}
                  onChange={(event) => onUnlimitedChange(event.target.checked)}
                />
              }
              label={
                <Typography variant="body2" color="text.secondary">
                  Unlimited
                </Typography>
              }
              className="mx-0"
            />
            <TextField
              type="number"
              size="small"
              label="Platform cap"
              value={unlimited || value == null ? '' : value}
              disabled={disabled || unlimited}
              slotProps={{ htmlInput: { min: 0 } }}
              onChange={(event) => {
                const next = event.target.value.trim();
                onValueChange(next === '' ? null : Number.parseInt(next, 10));
              }}
              sx={{ width: { xs: '100%', sm: 140 } }}
            />
          </Stack>
        </Stack>

        {!unlimited && previewCap != null ? (
          <LinearProgress
            variant="determinate"
            value={progressValue}
            color={isNearLimit ? 'warning' : 'primary'}
            className="h-1.5 rounded-full"
          />
        ) : null}
      </Stack>
    </Box>
  );
}

interface PlatformModuleAccessCardProps {
  orgModule: OrgModule;
  enabled: boolean;
  usageByKey: OrgEntitlementsSnapshot['limits'];
  platformCaps: Partial<Record<OrgLimitKey, OrgLimitValue>>;
  unlimitedCaps: Partial<Record<OrgLimitKey, boolean>>;
  platformFeatures: Record<OrgFeatureKey, boolean>;
  searchQuery: string;
  onToggleModule: () => void;
  onToggleArea: (featureKey: OrgFeatureKey) => void;
  onToggleCapability: (featureKey: OrgFeatureKey) => void;
  onEnableAllAreas: () => void;
  onDisableAllAreas: () => void;
  onUnlimitedChange: (limitKey: OrgLimitKey, unlimited: boolean) => void;
  onCapChange: (limitKey: OrgLimitKey, value: OrgLimitValue) => void;
}

export default function PlatformModuleAccessCard({
  orgModule,
  enabled,
  usageByKey,
  platformCaps,
  unlimitedCaps,
  platformFeatures,
  searchQuery,
  onToggleModule,
  onToggleArea,
  onToggleCapability,
  onEnableAllAreas,
  onDisableAllAreas,
  onUnlimitedChange,
  onCapChange,
}: PlatformModuleAccessCardProps) {
  const meta = ORG_MODULE_UI[orgModule];
  const Icon = meta.icon;
  const areaKeys = getAreasForModule(orgModule);
  const capabilityKeys = getCapabilitiesForModule(orgModule);
  const limits = getLimitsForModule(orgModule);
  const areaCounts = countModuleAreas(orgModule, platformFeatures);
  const areaProgress =
    areaCounts.total > 0 ? Math.round((areaCounts.enabled / areaCounts.total) * 100) : 0;

  return (
    <Card
      className={`dashboard-panel surface-panel overflow-hidden rounded-2xl shadow-none transition-opacity ${
        !enabled ? 'opacity-90' : ''
      }`}
    >
      <CardContent className="p-0">
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          className="items-start px-4 py-4 sm:items-center sm:justify-between md:px-6 md:py-5"
        >
          <Stack direction="row" spacing={2} className="min-w-0 flex-1 items-start">
            <Box
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${meta.accentClass}`}
            >
              <Icon fontSize="small" />
            </Box>
            <Box className="min-w-0 flex-1">
              <Typography variant="subtitle1" className="font-semibold text-foreground">
                {meta.label}
              </Typography>
              <Typography variant="body2" color="text.secondary" className="mt-0.5 leading-relaxed">
                {meta.description}
              </Typography>
              {enabled ? (
                <Stack spacing={1} className="mt-2 max-w-xs">
                  <Stack
                    direction="row"
                    spacing={1}
                    className="items-center justify-between"
                  >
                    <Typography variant="caption" color="text.secondary">
                      {areaCounts.enabled}/{areaCounts.total} product areas
                    </Typography>
                    <Typography variant="caption" className="font-medium text-primary">
                      {areaProgress}%
                    </Typography>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={areaProgress}
                    className="h-1 rounded-full"
                  />
                </Stack>
              ) : null}
            </Box>
          </Stack>

          <Stack direction="row" spacing={1.5} className="w-full items-center sm:w-auto">
            <Chip
              size="small"
              label={enabled ? 'Enabled' : 'Disabled'}
              color={enabled ? 'success' : 'default'}
              variant={enabled ? 'filled' : 'outlined'}
            />
            <Switch
              checked={enabled}
              onChange={onToggleModule}
              slotProps={{
                input: {
                  'aria-label': `${enabled ? 'Disable' : 'Enable'} ${meta.label}`,
                },
              }}
            />
          </Stack>
        </Stack>

        {enabled ? (
          <>
            <Divider className="border-surface-border/60" />

            <Box className="space-y-6 px-4 py-5 md:px-6 md:py-6">
              <Stack spacing={3}>
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={2}
                  className="items-start sm:items-center sm:justify-between"
                >
                  <Box>
                    <Typography variant="body2" className="font-semibold text-foreground">
                      Product areas
                    </Typography>
                    <Typography variant="caption" color="text.secondary" className="mt-0.5 block">
                      Control which {meta.label.toLowerCase()} pages this organization can access.
                    </Typography>
                  </Box>
                  <ButtonGroup
                    size="small"
                    variant="outlined"
                    className="shrink-0 shadow-none"
                    sx={{
                      '& .MuiButton-root': {
                        borderColor: 'var(--surface-border)',
                        color: 'var(--color-secondary)',
                        textTransform: 'none',
                        fontWeight: 500,
                        px: 2,
                      },
                    }}
                  >
                    <Button disabled={!enabled} onClick={onEnableAllAreas}>
                      Enable all
                    </Button>
                    <Button disabled={!enabled} onClick={onDisableAllAreas}>
                      Disable all
                    </Button>
                  </ButtonGroup>
                </Stack>

                <PlatformAreaToggleGrid
                  areaKeys={areaKeys}
                  platformFeatures={platformFeatures}
                  disabled={!enabled}
                  searchQuery={searchQuery}
                  onToggle={onToggleArea}
                />
              </Stack>

              {capabilityKeys.length > 0 ? (
                <Stack spacing={3}>
                  <Box>
                    <Typography variant="body2" className="font-semibold text-foreground">
                      Advanced capabilities
                    </Typography>
                    <Typography variant="caption" color="text.secondary" className="mt-0.5 block">
                      Optional add-on features within {meta.label.toLowerCase()}.
                    </Typography>
                  </Box>
                  <Stack spacing={1.5} className="rounded-2xl bg-surface-muted/40 p-2">
                    {capabilityKeys.map((featureKey) => {
                      const definition = ORG_FEATURE_DEFINITIONS[featureKey];
                      const featureEnabled = platformFeatures[featureKey];

                      return (
                        <Box
                          key={featureKey}
                          className={`rounded-xl px-4 py-3.5 transition-all duration-200 ${
                            featureEnabled
                              ? 'bg-background shadow-[0_1px_3px_rgba(15,23,42,0.06)]'
                              : 'bg-transparent hover:bg-background/70'
                          }`}
                        >
                          <Stack
                            direction={{ xs: 'column', sm: 'row' }}
                            spacing={2}
                            className="items-start sm:items-center sm:justify-between"
                          >
                            <Box className="min-w-0">
                              <Typography
                                variant="body2"
                                className={`font-semibold ${
                                  featureEnabled ? 'text-foreground' : 'text-foreground/70'
                                }`}
                              >
                                {definition.label}
                              </Typography>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                className="mt-0.5 block leading-relaxed"
                              >
                                {definition.description}
                              </Typography>
                            </Box>
                            <Stack direction="row" spacing={1.5} className="shrink-0 items-center">
                              <Chip
                                size="small"
                                label={featureEnabled ? 'On' : 'Off'}
                                color={featureEnabled ? 'primary' : 'default'}
                                variant={featureEnabled ? 'filled' : 'outlined'}
                                sx={{ minWidth: 44 }}
                              />
                              <Switch
                                checked={featureEnabled}
                                disabled={!enabled}
                                onChange={() => onToggleCapability(featureKey)}
                              />
                            </Stack>
                          </Stack>
                        </Box>
                      );
                    })}
                  </Stack>
                </Stack>
              ) : null}

              <Accordion
                disableGutters
                elevation={0}
                className="rounded-2xl bg-surface-muted/40 shadow-none before:hidden"
                sx={{
                  '&:before': { display: 'none' },
                  '&.Mui-expanded': { margin: 0 },
                }}
              >
                <AccordionSummary
                  expandIcon={<ExpandMoreOutlinedIcon className="text-foreground/50" />}
                  className="min-h-[56px] px-4 md:px-5"
                >
                  <Box>
                    <Typography variant="body2" className="font-semibold text-foreground">
                      Usage limits
                    </Typography>
                    <Typography variant="caption" color="text.secondary" className="mt-0.5 block">
                      Platform caps for billable resources in {meta.label.toLowerCase()}.
                    </Typography>
                  </Box>
                </AccordionSummary>
                <AccordionDetails className="space-y-2 px-3 pb-3 pt-0 md:px-4 md:pb-4">
                  {limits.map((definition) => {
                    const usage = usageByKey[definition.key];
                    return (
                      <LimitCapRow
                        key={definition.key}
                        label={definition.label}
                        used={usage.used}
                        value={platformCaps[definition.key] ?? null}
                        unlimited={unlimitedCaps[definition.key] ?? false}
                        disabled={!enabled}
                        onUnlimitedChange={(unlimited) =>
                          onUnlimitedChange(definition.key, unlimited)
                        }
                        onValueChange={(value) => onCapChange(definition.key, value)}
                      />
                    );
                  })}
                </AccordionDetails>
              </Accordion>
            </Box>
          </>
        ) : (
          <Box className="border-t border-surface-border/60 px-4 py-5 md:px-6">
            <Stack
              direction="row"
              spacing={2}
              className="items-center rounded-2xl bg-surface-muted/50 px-4 py-5"
            >
              <Box className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-foreground/5 text-foreground/40">
                <LockOutlinedIcon fontSize="small" />
              </Box>
              <Typography variant="body2" color="text.secondary" className="leading-relaxed">
                Enable {meta.label} to configure product areas, capabilities, and usage limits for
                this organization.
              </Typography>
            </Stack>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
