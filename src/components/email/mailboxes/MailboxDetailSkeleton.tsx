'use client';

import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';

export default function MailboxDetailSkeleton() {
  return (
    <Stack spacing={3}>
      <Skeleton width={160} height={40} className="rounded-2xl" />
      <Stack spacing={1}>
        <Skeleton width="50%" height={40} />
        <Skeleton width="35%" height={24} />
      </Stack>
      <Grid container spacing={2}>
        {Array.from({ length: 3 }).map((_, index) => (
          <Grid key={index} size={{ xs: 12, md: 4 }}>
            <Skeleton variant="rounded" height={88} className="rounded-2xl" />
          </Grid>
        ))}
      </Grid>
      <Skeleton variant="rounded" height={48} className="rounded-2xl" />
      <Skeleton variant="rounded" height={320} className="rounded-2xl" />
    </Stack>
  );
}
