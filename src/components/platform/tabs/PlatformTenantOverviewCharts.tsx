'use client';

import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  TenantCapacityPoint,
  TenantModuleAdoptionPoint,
  TenantResourceUsagePoint,
} from '@/lib/platform/tenant-dashboard';

function ChartShell({
  title,
  description,
  children,
  height = 280,
}: {
  title: string;
  description: string;
  children: ReactNode;
  height?: number;
}) {
  return (
    <Stack spacing={2} className="h-full">
      <Box>
        <Typography variant="subtitle1" className="font-semibold">
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary" className="mt-0.5">
          {description}
        </Typography>
      </Box>
      <Box sx={{ width: '100%', height }}>{children}</Box>
    </Stack>
  );
}

function ChartTooltipBox({
  active,
  payload,
  label,
  formatter,
}: {
  active?: boolean;
  // Recharts tooltip payload shape varies by chart type.
  payload?: readonly { value?: unknown; payload?: unknown }[];
  label?: string | number;
  formatter?: (value: number, payload?: Record<string, unknown>) => string;
}) {
  if (!active || !payload?.[0]) {
    return null;
  }

  const entry = payload[0];
  const row =
    entry.payload && typeof entry.payload === 'object'
      ? (entry.payload as Record<string, unknown>)
      : undefined;
  const rawValue = entry.value;
  const value =
    typeof rawValue === 'number'
      ? rawValue
      : Array.isArray(rawValue) && typeof rawValue[0] === 'number'
        ? rawValue[0]
        : Number(rawValue) || 0;
  const display =
    formatter && row
      ? formatter(value, row)
      : typeof rawValue === 'number'
        ? rawValue.toLocaleString()
        : String(rawValue ?? value);

  const heading =
    label != null
      ? String(label)
      : typeof row?.label === 'string'
        ? row.label
        : '';

  return (
    <Box
      sx={{
        px: 1.5,
        py: 1,
        borderRadius: 1.5,
        bgcolor: 'var(--surface)',
        border: '1px solid color-mix(in srgb, var(--foreground) 12%, transparent)',
      }}
    >
      <Typography variant="caption" className="block font-semibold">
        {heading}
      </Typography>
      <Typography variant="caption" color="text.secondary" className="block">
        {display}
      </Typography>
    </Box>
  );
}

interface ModuleAdoptionChartProps {
  points: TenantModuleAdoptionPoint[];
  enabledCount: number;
}

export function ModuleAdoptionChart({
  points,
  enabledCount,
}: ModuleAdoptionChartProps) {
  const enabledPoints = points.filter((point) => point.enabled);
  const disabledCount = points.length - enabledCount;

  return (
    <ChartShell
      title="Module adoption"
      description="Which product areas are active for this organization."
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        className="h-full items-center"
      >
        <Box className="h-full min-h-[220px] flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={enabledPoints}
                dataKey="value"
                nameKey="label"
                innerRadius="58%"
                outerRadius="82%"
                paddingAngle={3}
                stroke="none"
              >
                {enabledPoints.map((point) => (
                  <Cell key={point.module} fill={point.color} />
                ))}
              </Pie>
              <Tooltip
                content={({ active, payload }) => (
                  <ChartTooltipBox
                    active={active}
                    payload={payload}
                    formatter={() => 'Enabled'}
                  />
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </Box>
        <Stack spacing={1.5} className="min-w-[140px] shrink-0">
          {points.map((point) => (
            <Stack
              key={point.module}
              direction="row"
              spacing={1}
              className="items-center"
            >
              <Box
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                sx={{ bgcolor: point.enabled ? point.color : 'var(--surface-border)' }}
              />
              <Typography variant="body2" className="font-medium">
                {point.label}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                className="ml-auto"
              >
                {point.enabled ? 'On' : 'Off'}
              </Typography>
            </Stack>
          ))}
          {disabledCount > 0 ? (
            <Typography variant="caption" color="text.secondary" className="pt-1">
              {disabledCount} module{disabledCount === 1 ? '' : 's'} not provisioned
            </Typography>
          ) : null}
        </Stack>
      </Stack>
    </ChartShell>
  );
}

interface ResourceUsageChartProps {
  points: TenantResourceUsagePoint[];
}

export function ResourceUsageChart({ points }: ResourceUsageChartProps) {
  return (
    <ChartShell
      title="Resource usage"
      description="Current counts across mailboxes, CRM records, and projects."
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={points} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid
            stroke="color-mix(in srgb, var(--foreground) 8%, transparent)"
            vertical={false}
          />
          <XAxis
            dataKey="label"
            tick={{ fill: 'var(--color-secondary)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            interval={0}
            angle={-24}
            textAnchor="end"
            height={56}
          />
          <YAxis
            tick={{ fill: 'var(--color-secondary)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip
            content={({ active, payload, label }) => (
              <ChartTooltipBox
                active={active}
                payload={payload}
                label={label}
                formatter={(value, row) => {
                  const effective = row?.effective;
                  if (typeof effective === 'number') {
                    return `${value.toLocaleString()} of ${effective.toLocaleString()} used`;
                  }

                  return `${value.toLocaleString()} in use · No cap`;
                }}
              />
            )}
          />
          <Bar dataKey="used" radius={[6, 6, 0, 0]} maxBarSize={40}>
            {points.map((point) => (
              <Cell key={point.label} fill={point.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartShell>
  );
}

interface CapacityUsageChartProps {
  points: TenantCapacityPoint[];
}

export function CapacityUsageChart({ points }: CapacityUsageChartProps) {
  if (points.length === 0) {
    return (
      <ChartShell
        title="Capacity utilization"
        description="Share of each capped limit currently consumed."
      >
        <Box className="flex h-full min-h-[220px] items-center justify-center rounded-xl border border-dashed border-border/70 px-6 text-center">
          <Typography variant="body2" color="text.secondary">
            No capped limits configured — usage is tracked without hard ceilings.
          </Typography>
        </Box>
      </ChartShell>
    );
  }

  const chartData = [...points].sort((left, right) => right.percent - left.percent);

  return (
    <ChartShell
      title="Capacity utilization"
      description="Share of each capped limit currently consumed."
      height={Math.max(280, chartData.length * 44)}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
        >
          <CartesianGrid
            stroke="color-mix(in srgb, var(--foreground) 8%, transparent)"
            horizontal={false}
          />
          <XAxis
            type="number"
            domain={[0, 100]}
            tick={{ fill: 'var(--color-secondary)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(value: number) => `${value}%`}
          />
          <YAxis
            type="category"
            dataKey="label"
            width={96}
            tick={{ fill: 'var(--color-secondary)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            content={({ active, payload, label }) => (
              <ChartTooltipBox
                active={active}
                payload={payload}
                label={label}
                formatter={(value, row) => {
                  const used = row?.used;
                  const effective = row?.effective;
                  if (typeof used === 'number' && typeof effective === 'number') {
                    return `${value}% · ${used.toLocaleString()} of ${effective.toLocaleString()}`;
                  }

                  return `${value}%`;
                }}
              />
            )}
          />
          <Bar dataKey="percent" radius={[0, 6, 6, 0]} maxBarSize={18}>
            {chartData.map((point) => (
              <Cell
                key={point.label}
                fill={point.isNearLimit ? '#F59E0B' : point.color}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartShell>
  );
}
