import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';

export default function DetailSkeleton() {
  return (
    <Stack spacing={3} className="platform-chrome dashboard-chrome-x w-full">
      <Skeleton variant="rounded" height={44} width={220} />
      <Box>
        <Skeleton variant="text" width={140} height={18} />
        <Skeleton variant="text" width="min(420px, 80%)" height={40} className="mt-2" />
        <Skeleton variant="text" width="min(560px, 95%)" height={24} />
      </Box>
      <Skeleton variant="rounded" height={48} />
      <Skeleton variant="rounded" height={280} />
    </Stack>
  );
}
