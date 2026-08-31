'use client';

import ChevronRightOutlinedIcon from '@mui/icons-material/ChevronRightOutlined';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { SvgIconComponent } from '@mui/icons-material';
import Link from 'next/link';
import { useSettingsHref } from '@/hooks/useSettingsHref';

export interface SettingsMenuItemProps {
  href: string;
  label: string;
  description: string;
  icon: SvgIconComponent;
}

export default function SettingsMenuItem({
  href,
  label,
  description,
  icon: Icon,
}: SettingsMenuItemProps) {
  const resolvedHref = useSettingsHref(href);

  return (
    <Link
      href={resolvedHref}
      aria-label={`${label}: ${description}`}
      className="group/item flex items-start gap-3 rounded-2xl border border-slate-200/50 bg-white/30 p-3.5 no-underline backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:bg-white/90 hover:shadow-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 dark:border-slate-700/50 dark:bg-slate-900/20 dark:hover:border-primary/35 dark:hover:bg-slate-900/70 dark:hover:shadow-black/30"
    >
      <Box
        aria-hidden
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary shadow-sm transition-all duration-200 group-hover/item:scale-110 group-hover/item:bg-primary group-hover/item:text-white group-hover/item:shadow-md"
      >
        <Icon sx={{ fontSize: 20 }} />
      </Box>

      <Box className="min-w-0 flex-1">
        <Typography
          variant="body2"
          component="h3"
          className="font-semibold transition-colors duration-200 group-hover/item:text-primary"
        >
          {label}
        </Typography>
        <Typography
          variant="caption"
          color="text.secondary"
          className="mt-0.5 line-clamp-2 block leading-relaxed"
        >
          {description}
        </Typography>
      </Box>

      <ChevronRightOutlinedIcon
        aria-hidden
        className="mt-0.5 shrink-0 text-primary opacity-0 transition-all duration-200 group-hover/item:translate-x-0.5 group-hover/item:opacity-100"
        sx={{ fontSize: 18 }}
      />
    </Link>
  );
}
