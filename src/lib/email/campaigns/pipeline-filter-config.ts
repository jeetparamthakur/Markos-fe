import type { EmailCampaign } from '@/lib/email/campaigns/types';

export const CAMPAIGN_PIPELINE_PRIMARY_FILTER_KEYS = [
  'brandId',
  'campaignTypeId',
] as const;

export const CAMPAIGN_PIPELINE_SECONDARY_FILTER_KEYS = [
  'regionId',
  'audienceListId',
] as const;

export const CAMPAIGN_PIPELINE_FILTER_KEYS = [
  ...CAMPAIGN_PIPELINE_PRIMARY_FILTER_KEYS,
  ...CAMPAIGN_PIPELINE_SECONDARY_FILTER_KEYS,
] as const;

export type CampaignPipelineFilterKey =
  (typeof CAMPAIGN_PIPELINE_FILTER_KEYS)[number];

export interface CampaignPipelineFilterOption {
  value: string;
  label: string;
}

export interface CampaignPipelineFilterField {
  key: CampaignPipelineFilterKey;
  label: string;
  options: CampaignPipelineFilterOption[];
}

interface ConfigOptionInput {
  id: string;
  label: string;
}

interface AudienceListInput {
  id: string;
  name: string;
}

function isPrimaryFilterKey(key: string): key is CampaignPipelineFilterKey {
  return (CAMPAIGN_PIPELINE_PRIMARY_FILTER_KEYS as readonly string[]).includes(
    key,
  );
}

function mapConfigOptions(options: ConfigOptionInput[]): CampaignPipelineFilterOption[] {
  return options.map((option) => ({
    value: option.id,
    label: option.label,
  }));
}

function mapAudienceOptions(
  lists: AudienceListInput[],
): CampaignPipelineFilterOption[] {
  return lists.map((list) => ({
    value: list.id,
    label: list.name,
  }));
}

export function buildCampaignPipelineFilterFields(input: {
  brandOptions: ConfigOptionInput[];
  typeOptions: ConfigOptionInput[];
  regionOptions: ConfigOptionInput[];
  audienceLists: AudienceListInput[];
}): CampaignPipelineFilterField[] {
  return [
    {
      key: 'brandId',
      label: 'Product',
      options: mapConfigOptions(input.brandOptions),
    },
    {
      key: 'campaignTypeId',
      label: 'Campaign type',
      options: mapConfigOptions(input.typeOptions),
    },
    {
      key: 'regionId',
      label: 'Region',
      options: mapConfigOptions(input.regionOptions),
    },
    {
      key: 'audienceListId',
      label: 'Audience list',
      options: mapAudienceOptions(input.audienceLists),
    },
  ];
}

export function splitCampaignPipelineFilterFields(
  fields: CampaignPipelineFilterField[],
) {
  const primary = fields.filter((field) => isPrimaryFilterKey(field.key));
  const secondary = fields.filter((field) => !isPrimaryFilterKey(field.key));

  return { primary, secondary };
}

export function getActivePipelineFilters(
  filters: Record<string, string>,
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value.trim().length > 0),
  );
}

export function countActiveSecondaryPipelineFilters(
  filters: Record<string, string>,
  secondaryFields: CampaignPipelineFilterField[],
): number {
  const secondaryKeys = new Set<string>(
    secondaryFields.map((field) => field.key),
  );

  return Object.entries(filters).filter(
    ([key, value]) => secondaryKeys.has(key) && value.trim().length > 0,
  ).length;
}

export function getActiveSecondaryPipelineFilters(
  filters: Record<string, string>,
  secondaryFields: CampaignPipelineFilterField[],
): [string, string][] {
  const secondaryKeys = new Set<string>(
    secondaryFields.map((field) => field.key),
  );

  return Object.entries(filters).filter(
    ([key, value]) => secondaryKeys.has(key) && value.trim().length > 0,
  );
}

export function getCampaignPipelineFilterChipLabel(
  fieldKey: string,
  value: string,
  fields: CampaignPipelineFilterField[],
): string {
  const field = fields.find((item) => item.key === fieldKey);
  const optionLabel =
    field?.options.find((option) => option.value === value)?.label ?? value;

  return `${field?.label ?? fieldKey}: ${optionLabel}`;
}

export function filterCampaignsByPipelineFilters(
  campaigns: EmailCampaign[],
  filters: Record<string, string>,
): EmailCampaign[] {
  const activeFilters = getActivePipelineFilters(filters);
  const activeEntries = Object.entries(activeFilters);

  if (activeEntries.length === 0) {
    return campaigns;
  }

  return campaigns.filter((campaign) =>
    activeEntries.every(([key, value]) => {
      const campaignValue = campaign[key as keyof EmailCampaign];
      return campaignValue === value;
    }),
  );
}

export function buildCampaignPipelineBoardKey(
  search: string,
  filters: Record<string, string>,
): string {
  return `${search}-${JSON.stringify(getActivePipelineFilters(filters))}`;
}
