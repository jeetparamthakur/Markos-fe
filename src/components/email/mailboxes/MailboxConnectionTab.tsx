'use client';

import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import ExpandMoreOutlinedIcon from '@mui/icons-material/ExpandMoreOutlined';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import MailboxConnectionDetails from '@/components/email/mailboxes/MailboxConnectionDetails';
import MailboxFormFields from '@/components/email/mailboxes/MailboxFormFields';
import {
  toMailboxEditSchemaContext,
  toMailboxFormValues,
  toUpdateMailboxInput,
} from '@/lib/email/mailbox-form-utils';
import type { SenderMailbox } from '@/lib/email/mailbox-types';
import {
  createMailboxEditFormSchema,
  type MailboxFormValues,
} from '@/lib/schemas/mailbox';

interface MailboxConnectionTabProps {
  mailbox: SenderMailbox;
  isSaving: boolean;
  onUpdate: (input: ReturnType<typeof toUpdateMailboxInput>) => Promise<void>;
}

export default function MailboxConnectionTab({
  mailbox,
  isSaving,
  onUpdate,
}: MailboxConnectionTabProps) {
  const [expanded, setExpanded] = useState(false);
  const editSchema = useMemo(
    () => createMailboxEditFormSchema(toMailboxEditSchemaContext(mailbox)),
    [mailbox],
  );

  const form = useForm<MailboxFormValues>({
    resolver: zodResolver(editSchema),
    defaultValues: toMailboxFormValues(mailbox),
  });

  useEffect(() => {
    form.reset(toMailboxFormValues(mailbox));
  }, [mailbox, form]);

  const isConnected = mailbox.config.syncStatus === 'connected';

  async function onSubmit(values: MailboxFormValues) {
    await onUpdate(toUpdateMailboxInput(values, mailbox));
    setExpanded(false);
    form.reset(toMailboxFormValues(mailbox));
  }

  return (
    <Stack spacing={3}>
      {isConnected ? (
        <Box className="mailbox-form-callout">
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <CheckCircleOutlinedIcon className="text-primary" />
            <Stack spacing={0.25} className="min-w-0 flex-1">
              <Typography variant="body2" className="font-semibold">
                Mailbox connected
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {mailbox.config.providerLabel ??
                  'Credentials are stored securely. Update them only if your password changed.'}
              </Typography>
            </Stack>
          </Stack>
        </Box>
      ) : null}

      <Card className="dashboard-panel rounded-2xl shadow-none">
        <CardContent className="p-5">
          <Typography variant="subtitle1" className="mb-4 font-bold">
            Connection details
          </Typography>
          <MailboxConnectionDetails mailbox={mailbox} />
        </CardContent>
      </Card>

      <Accordion
        expanded={expanded}
        onChange={(_event, isExpanded) => setExpanded(isExpanded)}
        className="dashboard-panel rounded-2xl shadow-none before:hidden"
      >
        <AccordionSummary
          expandIcon={<ExpandMoreOutlinedIcon />}
          className="rounded-2xl px-5"
        >
          <Typography variant="subtitle1" className="font-bold">
            Update credentials
          </Typography>
        </AccordionSummary>
        <AccordionDetails className="px-5 pb-5">
          <FormProvider {...form}>
            <Stack spacing={3}>
              <MailboxFormFields
                isSaving={isSaving}
                mode="edit"
                showCredentials
                connectedMailbox={mailbox}
                credentialsOnly
              />

              <Stack direction="row" sx={{ justifyContent: 'flex-end' }}>
                <Button
                  variant="contained"
                  startIcon={
                    isSaving ? (
                      <CircularProgress size={18} color="inherit" />
                    ) : (
                      <SaveOutlinedIcon />
                    )
                  }
                  disabled={isSaving}
                  onClick={() => void form.handleSubmit(onSubmit)()}
                  className="rounded-2xl px-5 shadow-primary-soft"
                >
                  Save connection
                </Button>
              </Stack>
            </Stack>
          </FormProvider>
        </AccordionDetails>
      </Accordion>
    </Stack>
  );
}
