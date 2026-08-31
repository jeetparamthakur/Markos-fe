'use client';

import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import InputAdornment from '@mui/material/InputAdornment';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useMemo, useState } from 'react';
import PlatformModuleAccessCard from '@/components/platform/PlatformModuleAccessCard';
import { useNotify } from '@/hooks/useNotify';
import { getApiErrorMessage } from '@/lib/api';
import {
  updatePlatformTenantEntitlements,
  type TenantDetailResponse,
} from '@/lib/api/platform';
import { ORG_MODULE_UI } from '@/lib/org-entitlements/module-ui';
import {
  countEnabledAreas,
  getAreasForModule,
  getLimitsForModule,
  ORG_MODULES,
  type OrgEntitlementsSnapshot,
  type OrgFeatureKey,
  type OrgLimitKey,
  type OrgLimitValue,
  type OrgModule,
} from '@/lib/org-entitlements/types';

interface PlatformTenantEntitlementsEditorProps {
  tenant: TenantDetailResponse;
  initialSnapshot: OrgEntitlementsSnapshot;
  onSaved: () => void;
}

interface EditorDraft {
  enabledModules: OrgModule[];
  platformCaps: Partial<Record<OrgLimitKey, OrgLimitValue>>;
  unlimitedCaps: Partial<Record<OrgLimitKey, boolean>>;
  platformFeatures: Record<OrgFeatureKey, boolean>;
}

function buildUnlimitedCaps(
  caps: Partial<Record<OrgLimitKey, OrgLimitValue>>,
): Partial<Record<OrgLimitKey, boolean>> {
  const unlimited: Partial<Record<OrgLimitKey, boolean>> = {};

  for (const orgModule of ORG_MODULES) {
    for (const definition of getLimitsForModule(orgModule)) {
      unlimited[definition.key] = caps[definition.key] == null;
    }
  }

  return unlimited;
}

function buildDraft(snapshot: OrgEntitlementsSnapshot): EditorDraft {
  return {
    enabledModules: [...snapshot.enabledModules],
    platformCaps: { ...snapshot.platformCaps },
    unlimitedCaps: buildUnlimitedCaps(snapshot.platformCaps),
    platformFeatures: { ...snapshot.platformFeatures },
  };
}

function serializeDraft(draft: EditorDraft): string {
  return JSON.stringify({
    enabledModules: [...draft.enabledModules].sort(),
    platformCaps: draft.platformCaps,
    unlimitedCaps: draft.unlimitedCaps,
    platformFeatures: draft.platformFeatures,
  });
}

export default function PlatformTenantEntitlementsEditor({
  tenant,
  initialSnapshot,
  onSaved,
}: PlatformTenantEntitlementsEditorProps) {
  const { notifyError, notifySuccess } = useNotify();
  const baselineDraft = useMemo(() => buildDraft(initialSnapshot), [initialSnapshot]);
  const [baseline, setBaseline] = useState(baselineDraft);
  const [draft, setDraft] = useState(baselineDraft);
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const isDirty = serializeDraft(draft) !== serializeDraft(baseline);
  const areaSummary = countEnabledAreas(draft.platformFeatures, draft.enabledModules);
  const areaProgress =
    areaSummary.total > 0
      ? Math.round((areaSummary.enabled / areaSummary.total) * 100)
      : 0;

  function toggleModule(orgModule: OrgModule) {
    setDraft((current) => ({
      ...current,
      enabledModules: current.enabledModules.includes(orgModule)
        ? current.enabledModules.filter((entry) => entry !== orgModule)
        : [...current.enabledModules, orgModule],
    }));
  }

  function updateCap(limitKey: OrgLimitKey, value: OrgLimitValue) {
    setDraft((current) => ({
      ...current,
      platformCaps: { ...current.platformCaps, [limitKey]: value },
    }));
  }

  function updateUnlimited(limitKey: OrgLimitKey, unlimited: boolean) {
    setDraft((current) => {
      const nextUnlimited = { ...current.unlimitedCaps, [limitKey]: unlimited };
      const nextCaps = { ...current.platformCaps };

      if (unlimited) {
        nextCaps[limitKey] = null;
      }

      return {
        ...current,
        unlimitedCaps: nextUnlimited,
        platformCaps: nextCaps,
      };
    });
  }

  function togglePlatformFeature(featureKey: OrgFeatureKey) {
    setDraft((current) => ({
      ...current,
      platformFeatures: {
        ...current.platformFeatures,
        [featureKey]: !current.platformFeatures[featureKey],
      },
    }));
  }

  function setAreaFeatures(orgModule: OrgModule, enabled: boolean) {
    setDraft((current) => {
      const nextFeatures = { ...current.platformFeatures };
      for (const featureKey of getAreasForModule(orgModule)) {
        nextFeatures[featureKey] = enabled;
      }
      return { ...current, platformFeatures: nextFeatures };
    });
  }

  function handleReset() {
    setDraft(baseline);
  }

  async function handleSave() {
    setIsSaving(true);

    try {
      const normalizedCaps = Object.fromEntries(
        ORG_MODULES.flatMap((orgModule) =>
          getLimitsForModule(orgModule).map((definition) => {
            const limitKey = definition.key;
            if (draft.unlimitedCaps[limitKey]) {
              return [limitKey, null];
            }
            return [limitKey, draft.platformCaps[limitKey] ?? null];
          }),
        ),
      ) as Partial<Record<OrgLimitKey, OrgLimitValue>>;

      await updatePlatformTenantEntitlements(tenant.id, {
        enabledModules: draft.enabledModules,
        platformCaps: normalizedCaps,
        platformFeatures: draft.platformFeatures,
      });

      const savedDraft: EditorDraft = {
        enabledModules: [...draft.enabledModules],
        platformCaps: normalizedCaps,
        unlimitedCaps: buildUnlimitedCaps(normalizedCaps),
        platformFeatures: { ...draft.platformFeatures },
      };
      setBaseline(savedDraft);
      setDraft(savedDraft);

      notifySuccess('Organization access updated');
      onSaved();
    } catch (error) {
      notifyError(getApiErrorMessage(error, 'Unable to save organization access'));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Box className="relative w-full pb-24">
      <Stack spacing={3}>
        <Box className="dashboard-panel surface-panel rounded-2xl px-4 py-4 md:px-6 md:py-5">
          <Stack
            direction={{ xs: 'column', lg: 'row' }}
            spacing={3}
            className="items-start lg:items-center lg:justify-between"
          >
            <Stack spacing={2} className="min-w-0 flex-1">
              <Box>
                <Typography variant="subtitle1" className="font-semibold text-foreground">
                  Access summary
                </Typography>
                <Typography variant="body2" color="text.secondary" className="mt-1">
                  {draft.enabledModules.length} of {ORG_MODULES.length} modules ·{' '}
                  {areaSummary.enabled}/{areaSummary.total} product areas enabled
                </Typography>
              </Box>

              <Stack spacing={1.5} className="max-w-md">
                <Stack direction="row" spacing={1} className="items-center justify-between">
                  <Typography variant="caption" color="text.secondary">
                    Product area coverage
                  </Typography>
                  <Typography variant="caption" className="font-medium text-primary">
                    {areaProgress}%
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={areaProgress}
                  className="h-1.5 rounded-full"
                />
              </Stack>

              <Stack direction="row" spacing={1} className="flex-wrap">
                {ORG_MODULES.map((orgModule) => {
                  const meta = ORG_MODULE_UI[orgModule];
                  const isEnabled = draft.enabledModules.includes(orgModule);
                  const ModuleIcon = meta.icon;

                  return (
                    <Chip
                      key={orgModule}
                      size="small"
                      icon={<ModuleIcon sx={{ fontSize: '14px !important' }} />}
                      label={meta.label}
                      color={isEnabled ? 'primary' : 'default'}
                      variant={isEnabled ? 'filled' : 'outlined'}
                      className={isEnabled ? '' : 'opacity-60'}
                    />
                  );
                })}
              </Stack>
            </Stack>

            <TextField
              size="small"
              placeholder="Search product areas..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchOutlinedIcon fontSize="small" className="text-foreground/40" />
                    </InputAdornment>
                  ),
                },
              }}
              sx={{
                width: { xs: '100%', lg: 300 },
                '& .MuiOutlinedInput-root': {
                  backgroundColor: 'var(--surface)',
                },
              }}
            />
          </Stack>
        </Box>

        {ORG_MODULES.map((orgModule) => (
          <PlatformModuleAccessCard
            key={orgModule}
            orgModule={orgModule}
            enabled={draft.enabledModules.includes(orgModule)}
            usageByKey={initialSnapshot.limits}
            platformCaps={draft.platformCaps}
            unlimitedCaps={draft.unlimitedCaps}
            platformFeatures={draft.platformFeatures}
            searchQuery={searchQuery}
            onToggleModule={() => toggleModule(orgModule)}
            onToggleArea={togglePlatformFeature}
            onToggleCapability={togglePlatformFeature}
            onEnableAllAreas={() => setAreaFeatures(orgModule, true)}
            onDisableAllAreas={() => setAreaFeatures(orgModule, false)}
            onUnlimitedChange={updateUnlimited}
            onCapChange={updateCap}
          />
        ))}
      </Stack>

      <Box
        className={`fixed inset-x-0 bottom-0 z-20 border-t border-surface-border/70 bg-background/90 backdrop-blur-md transition-transform duration-200 ${
          isDirty ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <Box className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between md:px-8">
          <Typography variant="body2" color="text.secondary">
            You have unsaved changes to module access, product areas, and platform caps.
          </Typography>
          <Stack direction="row" spacing={1.5}>
            <Button variant="outlined" disabled={isSaving} onClick={handleReset}>
              Reset
            </Button>
            <Button variant="contained" disabled={isSaving} onClick={() => void handleSave()}>
              {isSaving ? 'Saving…' : 'Save access settings'}
            </Button>
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}
