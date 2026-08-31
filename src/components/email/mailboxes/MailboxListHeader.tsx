'use client';

import Typography from '@mui/material/Typography';

export default function MailboxListHeader() {
  return (
    <div className="mailbox-list-header hidden md:grid">
      <Typography variant="caption" color="text.secondary" className="font-semibold">
        Mailbox
      </Typography>
      <Typography variant="caption" color="text.secondary" className="font-semibold">
        Status
      </Typography>
      <Typography variant="caption" color="text.secondary" className="font-semibold">
        Daily sends
      </Typography>
      <span className="sr-only">Actions</span>
    </div>
  );
}
