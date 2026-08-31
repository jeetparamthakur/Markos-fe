'use client';

import Box from '@mui/material/Box';
import FormControlLabel from '@mui/material/FormControlLabel';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';
import { getFeatureDefinition, getFeatureIcon } from '@/lib/org-entitlements/feature-ui';
import type { OrgFeatureKey } from '@/lib/org-entitlements/types';

interface PlatformAreaToggleGridProps {
  areaKeys: OrgFeatureKey[];
  platformFeatures: Record<OrgFeatureKey, boolean>;
  disabled: boolean;
  searchQuery: string;
  onToggle: (featureKey: OrgFeatureKey) => void;
}

export default function PlatformAreaToggleGrid({
  areaKeys,
  platformFeatures,
  disabled,
  searchQuery,
  onToggle,
}: PlatformAreaToggleGridProps) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleKeys = areaKeys.filter((featureKey) => {
    if (!normalizedQuery) {
      return true;
    }

    const definition = getFeatureDefinition(featureKey);
    return (
      definition.label.toLowerCase().includes(normalizedQuery) ||
      definition.description.toLowerCase().includes(normalizedQuery)
    );
  });

  if (visibleKeys.length === 0) {
    return (
      <Box className="rounded-2xl bg-surface-muted/50 px-4 py-10 text-center">
        <Typography variant="body2" color="text.secondary">
          No product areas match your search.
        </Typography>
      </Box>
    );
  }

  return (
    <Box className="rounded-2xl bg-surface-muted/40 p-2">
      <Box className="grid grid-cols-1 gap-1.5 md:grid-cols-2 xl:grid-cols-3">
        {visibleKeys.map((featureKey) => {
          const definition = getFeatureDefinition(featureKey);
          const Icon = getFeatureIcon(featureKey) ?? TuneOutlinedIcon;
          const enabled = platformFeatures[featureKey];

          return (
            <Box
              key={featureKey}
              className={`rounded-xl px-3.5 py-3.5 transition-all duration-200 ${
                disabled ? 'pointer-events-none opacity-45' : ''
              } ${
                enabled
                  ? 'bg-background shadow-[0_1px_3px_rgba(15,23,42,0.06)]'
                  : 'bg-transparent hover:bg-background/70'
              }`}
            >
              <Stack direction="row" spacing={2} className="items-start">
                <Box
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                    enabled
                      ? 'bg-primary/10 text-primary'
                      : 'bg-foreground/5 text-foreground/45'
                  }`}
                >
                  <Icon sx={{ fontSize: 18 }} />
                </Box>
                <Box className="min-w-0 flex-1">
                  <Stack
                    direction="row"
                    spacing={1}
                    className="items-start justify-between gap-2"
                  >
                    <Box className="min-w-0">
                      <Typography
                        variant="body2"
                        className={`font-semibold ${
                          enabled ? 'text-foreground' : 'text-foreground/70'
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
                    <FormControlLabel
                      control={
                        <Switch
                          size="small"
                          checked={enabled}
                          disabled={disabled}
                          onChange={() => onToggle(featureKey)}
                          slotProps={{
                            input: {
                              'aria-label': `${enabled ? 'Disable' : 'Enable'} ${definition.label}`,
                            },
                          }}
                        />
                      }
                      label=""
                      className="m-0 shrink-0"
                    />
                  </Stack>
                </Box>
              </Stack>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
