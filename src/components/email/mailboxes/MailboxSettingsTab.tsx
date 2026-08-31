'use client';

import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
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

interface MailboxSettingsTabProps {
  mailbox: SenderMailbox;
  isSaving: boolean;
  onUpdate: (input: ReturnType<typeof toUpdateMailboxInput>) => Promise<void>;
}

export default function MailboxSettingsTab({
  mailbox,
  isSaving,
  onUpdate,
}: MailboxSettingsTabProps) {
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

  async function onSubmit(values: MailboxFormValues) {
    await onUpdate(toUpdateMailboxInput(values, mailbox));
  }

  return (
    <Card className="dashboard-panel rounded-2xl shadow-none">
      <CardContent className="p-5">
        <FormProvider {...form}>
          <Stack spacing={3}>
            <MailboxFormFields
              isSaving={isSaving}
              mode="edit"
              showCredentials={false}
              connectedMailbox={mailbox}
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
                Save settings
              </Button>
            </Stack>
          </Stack>
        </FormProvider>
      </CardContent>
    </Card>
  );
}
