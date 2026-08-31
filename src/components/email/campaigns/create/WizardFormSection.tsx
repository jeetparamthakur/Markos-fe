'use client';

import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

interface WizardFormSectionProps {
  title?: string;
  description?: string;
  children: React.ReactNode;
  /** When true, adds a top border and padding (for sections after the first). */
  divided?: boolean;
}

export default function WizardFormSection({
  title,
  description,
  children,
  divided = false,
}: WizardFormSectionProps) {
  return (
    <Stack
      spacing={2.5}
      className={divided ? 'border-t border-surface-border pt-6' : undefined}
    >
      {title ? (
        <Stack spacing={0.5}>
          <Typography variant="subtitle1" component="h3" className="font-bold">
            {title}
          </Typography>
          {description ? (
            <Typography variant="body2" color="text.secondary">
              {description}
            </Typography>
          ) : null}
        </Stack>
      ) : null}
      {children}
    </Stack>
  );
}
