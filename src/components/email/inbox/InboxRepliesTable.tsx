'use client';

import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import DataTable from '@/components/data-table/DataTable';
import type { InboxReply } from '@/lib/email/inbox/inbox-types';
import {
  formatReplyCategoryLabel,
  getReplyCategoryChipColor,
} from '@/lib/email/campaigns/reply-category-utils';
import { formatTrackingTimestamp } from '@/lib/email/campaigns/recipient-status-utils';

interface InboxReplyRow extends Record<string, unknown> {
  id: string;
  from: string;
  fromEmail: string;
  campaignName: string;
  replySubject: string | null;
  repliedAt: string | null;
  replyCategory: string | null;
  reply: InboxReply;
}

interface InboxRepliesTableProps {
  replies: InboxReply[];
  isLoading: boolean;
  onRowClick: (reply: InboxReply) => void;
}

function toRow(reply: InboxReply): InboxReplyRow {
  return {
    id: reply.recipientId,
    from: reply.recipientName ?? reply.recipientEmail,
    fromEmail: reply.recipientEmail,
    campaignName: reply.campaignName,
    replySubject: reply.replySubject,
    repliedAt: reply.repliedAt,
    replyCategory: reply.replyCategory,
    reply,
  };
}

export default function InboxRepliesTable({
  replies,
  isLoading,
  onRowClick,
}: InboxRepliesTableProps) {
  const rows = replies.map(toRow);

  return (
    <DataTable<InboxReplyRow>
      tableId="email-inbox-replies"
      rows={rows}
      getRowId={(row) => row.id}
      isLoading={isLoading}
      excludeFields={['id', 'reply', 'fromEmail']}
      columnOverrides={{
        from: {
          label: 'From',
          render: (row) => (
            <Stack spacing={0.25}>
              <Typography variant="body2" className="font-medium">
                {row.from}
              </Typography>
              {row.from !== row.fromEmail ? (
                <Typography variant="caption" color="text.secondary">
                  {row.fromEmail}
                </Typography>
              ) : null}
            </Stack>
          ),
        },
        campaignName: { label: 'Campaign' },
        replySubject: {
          label: 'Subject',
          render: (row) => row.replySubject ?? '—',
        },
        repliedAt: {
          label: 'Replied',
          render: (row) => formatTrackingTimestamp(row.repliedAt),
        },
        replyCategory: {
          label: 'Category',
          render: (row) =>
            row.replyCategory ? (
              <Chip
                label={formatReplyCategoryLabel(row.replyCategory)}
                color={getReplyCategoryChipColor(row.replyCategory)}
                size="small"
                className="rounded-lg"
              />
            ) : (
              'Uncategorized'
            ),
        },
      }}
      emptyMessage="No replies yet. Replies from campaign recipients will appear here once detected."
      noResultsMessage="No replies match your search or filters."
      enableSearch={false}
      enablePagination={false}
      persistPreferences={false}
      onRowClick={(row) => onRowClick(row.reply)}
    />
  );
}
