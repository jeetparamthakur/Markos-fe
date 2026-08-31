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
import type { MailboxChartPoint } from '@/lib/email/mailbox-dashboard-metrics';

function ChartShell({
  title,
  description,
  children,
  height = 260,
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
  payload?: readonly { value?: unknown; payload?: unknown }[];
  label?: string | number;
  formatter?: (value: number, row?: Record<string, unknown>) => string;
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

function DonutLegend({ points }: { points: MailboxChartPoint[] }) {
  const total = points.reduce((sum, point) => sum + point.value, 0);

  return (
    <Stack spacing={1.25} className="min-w-[140px] shrink-0">
      {points.map((point) => (
        <Stack key={point.label} direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <Box
            className="h-2.5 w-2.5 shrink-0 rounded-full"
            sx={{ bgcolor: point.color }}
          />
          <Typography variant="body2" className="font-medium">
            {point.label}
          </Typography>
          <Typography variant="caption" color="text.secondary" className="ml-auto tabular-nums">
            {point.value}
            {total > 0 ? ` (${Math.round((point.value / total) * 100)}%)` : ''}
          </Typography>
        </Stack>
      ))}
    </Stack>
  );
}

function EmptyChartState({ message }: { message: string }) {
  return (
    <Box className="flex h-full min-h-[200px] items-center justify-center rounded-xl border border-dashed border-surface-border px-6 text-center">
      <Typography variant="body2" color="text.secondary">
        {message}
      </Typography>
    </Box>
  );
}

interface DonutChartProps {
  points: MailboxChartPoint[];
  title: string;
  description: string;
  emptyMessage: string;
}

function MailboxDonutChart({
  points,
  title,
  description,
  emptyMessage,
}: DonutChartProps) {
  if (points.length === 0) {
    return (
      <ChartShell title={title} description={description}>
        <EmptyChartState message={emptyMessage} />
      </ChartShell>
    );
  }

  return (
    <ChartShell title={title} description={description}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        className="h-full items-center"
      >
        <Box className="h-full min-h-[200px] flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={points}
                dataKey="value"
                nameKey="label"
                innerRadius="58%"
                outerRadius="82%"
                paddingAngle={3}
                stroke="none"
              >
                {points.map((point) => (
                  <Cell key={point.label} fill={point.color} />
                ))}
              </Pie>
              <Tooltip
                content={({ active, payload }) => (
                  <ChartTooltipBox
                    active={active}
                    payload={payload}
                    formatter={(value) => `${value.toLocaleString()} mailbox${value === 1 ? '' : 'es'}`}
                  />
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </Box>
        <DonutLegend points={points} />
      </Stack>
    </ChartShell>
  );
}

export function ProviderMixChart({ points }: { points: MailboxChartPoint[] }) {
  return (
    <MailboxDonutChart
      points={points}
      title="Provider mix"
      description="How your sender accounts are distributed across providers."
      emptyMessage="Add a mailbox to see provider distribution."
    />
  );
}

export function ConnectionHealthChart({ points }: { points: MailboxChartPoint[] }) {
  return (
    <MailboxDonutChart
      points={points}
      title="Connection health"
      description="Sync status across your connected mailboxes."
      emptyMessage="No connection data yet."
    />
  );
}

export function FleetCapacityChart({ points }: { points: MailboxChartPoint[] }) {
  const total = points.reduce((sum, point) => sum + point.value, 0);

  if (total === 0) {
    return (
      <ChartShell
        title="Fleet send capacity"
        description="Combined daily send limit across all mailboxes."
      >
        <EmptyChartState message="No send capacity configured yet." />
      </ChartShell>
    );
  }

  return (
    <ChartShell
      title="Fleet send capacity"
      description="Combined daily send limit across all mailboxes."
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
                formatter={(value) => `${value.toLocaleString()} sends`}
              />
            )}
          />
          <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={72}>
            {points.map((point) => (
              <Cell key={point.label} fill={point.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartShell>
  );
}

export function SendUsageByMailboxChart({ points }: { points: MailboxChartPoint[] }) {
  if (points.length === 0) {
    return (
      <ChartShell
        title="Send usage by mailbox"
        description="Daily send limit consumption per sender account."
        height={Math.max(260, 120)}
      >
        <EmptyChartState message="Add mailboxes to compare send usage." />
      </ChartShell>
    );
  }

  const chartData = [...points].sort((left, right) => right.value - left.value);

  return (
    <ChartShell
      title="Send usage by mailbox"
      description="Daily send limit consumption per sender account."
      height={Math.max(260, chartData.length * 44)}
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
            width={112}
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
                  const limit = row?.limit;
                  if (typeof used === 'number' && typeof limit === 'number') {
                    return `${value}% · ${used.toLocaleString()} of ${limit.toLocaleString()} sends`;
                  }

                  return `${value}%`;
                }}
              />
            )}
          />
          <Bar dataKey="value" radius={[0, 6, 6, 0]} maxBarSize={18}>
            {chartData.map((point) => (
              <Cell key={point.label} fill={point.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartShell>
  );
}

export function FeatureAdoptionChart({ points }: { points: MailboxChartPoint[] }) {
  if (points.length === 0) {
    return (
      <ChartShell
        title="Fleet features"
        description="Warmup, deliverability, and active sender counts."
      >
        <EmptyChartState message="No feature data available." />
      </ChartShell>
    );
  }

  return (
    <ChartShell
      title="Fleet features"
      description="Warmup, deliverability, and active sender counts."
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
            angle={-18}
            textAnchor="end"
            height={52}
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
                formatter={(value) => value.toLocaleString()}
              />
            )}
          />
          <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={48}>
            {points.map((point) => (
              <Cell key={point.label} fill={point.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartShell>
  );
}
