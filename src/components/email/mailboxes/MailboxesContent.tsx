'use client';

import AddIcon from '@mui/icons-material/Add';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import AddMailboxDialog from '@/components/email/mailboxes/AddMailboxDialog';
import MailboxCard from '@/components/email/mailboxes/MailboxCard';
import MailboxDashboardPanel from '@/components/email/mailboxes/MailboxDashboardPanel';
import MailboxEmptyState from '@/components/email/mailboxes/MailboxEmptyState';
import MailboxHealthBanner from '@/components/email/mailboxes/MailboxHealthBanner';
import MailboxListHeader from '@/components/email/mailboxes/MailboxListHeader';
import MailboxListRow from '@/components/email/mailboxes/MailboxListRow';
import MailboxesToolbar, {
  filterMailboxes,
  persistMailboxViewMode,
  readMailboxViewMode,
  type MailboxProviderFilter,
  type MailboxStatusFilter,
  type MailboxViewMode,
} from '@/components/email/mailboxes/MailboxesToolbar';
import { useMailboxes } from '@/hooks/useMailboxes';
import { useNotify } from '@/hooks/useNotify';
import { useOrgPath } from '@/hooks/useOrgPath';
import { getApiErrorMessage } from '@/lib/api/client';
import { sortMailboxes, type MailboxSortKey } from '@/lib/email/mailbox-display';
import { getMailboxErrorMessage } from '@/lib/email/mailbox-error-messages';
import type { OAuthPrefill } from '@/lib/email/mailbox-types';

const OAUTH_RECONNECT_STORAGE_KEY = 'mailbox-oauth-reconnect-id';

interface OAuthCallbackState {
  prefill: OAuthPrefill | null;
  errorMessage: string | null;
  successMessage: string | null;
}

function parseOAuthCallback(): OAuthCallbackState {
  if (typeof window === 'undefined') {
    return { prefill: null, errorMessage: null, successMessage: null };
  }

  const params = new URLSearchParams(window.location.search);
  const oauth = params.get('oauth');

  if (!oauth) {
    return { prefill: null, errorMessage: null, successMessage: null };
  }

  if (oauth === 'error') {
    return {
      prefill: null,
      errorMessage: getMailboxErrorMessage(
        params.get('message') ?? '',
        'Could not connect your email account. Try again.',
      ),
      successMessage: null,
    };
  }

  if (oauth === 'success') {
    const provider = params.get('provider');
    const email = params.get('email');
    const oauthToken = params.get('oauthToken');

    if (
      (provider === 'gmail' || provider === 'outlook') &&
      email &&
      oauthToken
    ) {
      return {
        prefill: { provider, email, oauthToken },
        errorMessage: null,
        successMessage:
          provider === 'gmail'
            ? 'Google account connected. Finish the form and add your mailbox.'
            : 'Microsoft account connected. Finish the form and add your mailbox.',
      };
    }
  }

  return { prefill: null, errorMessage: null, successMessage: null };
}

export default function MailboxesContent() {
  const router = useRouter();
  const toOrgPath = useOrgPath();
  const {
    mailboxes,
    isLoading,
    isSaving,
    error,
    createMailbox,
    updateMailbox,
  } = useMailboxes();
  const { notifyError, notifySuccess } = useNotify();
  const shownFetchErrorRef = useRef<string | null>(null);
  const oauthHandledRef = useRef(false);
  const [oauthCallback] = useState(() => parseOAuthCallback());

  const [addOpen, setAddOpen] = useState(() => Boolean(oauthCallback.prefill));
  const [oauthPrefill, setOauthPrefill] = useState<OAuthPrefill | null>(
    () => oauthCallback.prefill,
  );
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<MailboxStatusFilter>('all');
  const [providerFilter, setProviderFilter] = useState<MailboxProviderFilter>('all');
  const [sortKey, setSortKey] = useState<MailboxSortKey>('status');
  const [viewMode, setViewMode] = useState<MailboxViewMode>(() => readMailboxViewMode());
  const [savingMailboxId, setSavingMailboxId] = useState<string | null>(null);

  const filteredMailboxes = useMemo(() => {
    const filtered = filterMailboxes(mailboxes, search, statusFilter, providerFilter);
    return sortMailboxes(filtered, sortKey);
  }, [mailboxes, search, statusFilter, providerFilter, sortKey]);

  function handleViewModeChange(nextMode: MailboxViewMode) {
    setViewMode(nextMode);
    persistMailboxViewMode(nextMode);
  }

  function handleClearFilters() {
    setSearch('');
    setStatusFilter('all');
    setProviderFilter('all');
  }

  function handleShowAttention() {
    setStatusFilter('attention');
    setSortKey('status');
  }

  const mailboxHref = useCallback(
    (id: string) => toOrgPath(`/email/mailboxes/${id}`),
    [toOrgPath],
  );

  const mailboxConnectionHref = useCallback(
    (id: string) => `${mailboxHref(id)}?tab=connection`,
    [mailboxHref],
  );

  useEffect(() => {
    if (!error || error === shownFetchErrorRef.current) {
      return;
    }

    shownFetchErrorRef.current = error;
    notifyError(getMailboxErrorMessage(error, 'Could not load mailboxes.'));
  }, [error, notifyError]);

  useEffect(() => {
    if (oauthHandledRef.current) {
      return;
    }

    if (
      !oauthCallback.errorMessage &&
      !oauthCallback.successMessage &&
      !window.location.search.includes('oauth=')
    ) {
      return;
    }

    oauthHandledRef.current = true;

    const reconnectMailboxId = sessionStorage.getItem(OAUTH_RECONNECT_STORAGE_KEY);
    const cleanUrl = `${window.location.pathname}${window.location.hash}`;
    window.history.replaceState({}, '', cleanUrl);

    if (oauthCallback.errorMessage) {
      sessionStorage.removeItem(OAUTH_RECONNECT_STORAGE_KEY);
      notifyError(oauthCallback.errorMessage);
      return;
    }

    if (oauthCallback.prefill && reconnectMailboxId) {
      void (async () => {
        try {
          await updateMailbox(reconnectMailboxId, {
            oauthToken: oauthCallback.prefill!.oauthToken,
          });
          sessionStorage.removeItem(OAUTH_RECONNECT_STORAGE_KEY);
          notifySuccess('Mailbox reconnected successfully.');
          router.push(mailboxConnectionHref(reconnectMailboxId));
        } catch (err) {
          sessionStorage.removeItem(OAUTH_RECONNECT_STORAGE_KEY);
          notifyError(
            getMailboxErrorMessage(
              getApiErrorMessage(err, 'Failed to reconnect mailbox'),
              'Failed to reconnect mailbox',
            ),
          );
        }
      })();
      return;
    }

    if (oauthCallback.successMessage) {
      notifySuccess(oauthCallback.successMessage);
    }
  }, [oauthCallback, notifyError, notifySuccess, updateMailbox, router, mailboxConnectionHref]);

  async function handleCreate(input: Parameters<typeof createMailbox>[0]) {
    try {
      const created = await createMailbox(input);
      notifySuccess('Mailbox added successfully.');
      router.push(mailboxConnectionHref(created.id));
    } catch (err) {
      const message = getMailboxErrorMessage(
        getApiErrorMessage(err, 'Failed to create mailbox'),
        'Failed to create mailbox',
      );
      notifyError(message);
      throw err;
    }
  }

  async function handleDeliverabilityChange(mailboxId: string, enabled: boolean) {
    setSavingMailboxId(mailboxId);

    try {
      await updateMailbox(mailboxId, { deliverabilityEnabled: enabled });
      notifySuccess(
        enabled ? 'Deliverability monitoring enabled.' : 'Deliverability monitoring disabled.',
      );
    } catch (err) {
      notifyError(
        getMailboxErrorMessage(
          getApiErrorMessage(err, 'Failed to update deliverability'),
          'Failed to update deliverability',
        ),
      );
    } finally {
      setSavingMailboxId(null);
    }
  }

  return (
    <Stack spacing={2.5}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
      >
        <Box>
          <Typography
            variant="h5"
            component="h1"
            className="font-bold tracking-tight"
            sx={{ letterSpacing: '-0.02em' }}
          >
            Mailboxes
          </Typography>
          <Typography variant="body2" color="text.secondary" className="mt-0.5">
            Sender accounts for your campaigns
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setAddOpen(true)}
          className="shrink-0 rounded-2xl px-5 py-2.5 shadow-primary-soft"
        >
          Add mailbox
        </Button>
      </Stack>

      {!isLoading && mailboxes.length > 0 ? (
        <MailboxHealthBanner
          mailboxes={mailboxes}
          detailHref={(id) => mailboxHref(id)}
        />
      ) : null}

      {!isLoading && mailboxes.length === 0 ? null : (
        <MailboxDashboardPanel
          mailboxes={mailboxes}
          isLoading={isLoading}
          onShowAttention={handleShowAttention}
        />
      )}

      {mailboxes.length > 0 ? (
        <>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1}
            sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
            className="pt-1"
          >
            <Box>
              <Typography variant="h6" className="font-bold tracking-tight">
                All mailboxes
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Search, filter, and manage individual sender accounts
              </Typography>
            </Box>
          </Stack>

          <MailboxesToolbar
          search={search}
          statusFilter={statusFilter}
          providerFilter={providerFilter}
          sortKey={sortKey}
          viewMode={viewMode}
          resultCount={filteredMailboxes.length}
          totalCount={mailboxes.length}
          onSearchChange={setSearch}
          onStatusFilterChange={setStatusFilter}
          onProviderFilterChange={setProviderFilter}
          onSortKeyChange={setSortKey}
          onViewModeChange={handleViewModeChange}
          onClearFilters={handleClearFilters}
        />
        </>
      ) : null}

      {isLoading ? (
        <Stack spacing={1.5}>
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} variant="rounded" height={72} className="rounded-2xl" />
          ))}
        </Stack>
      ) : mailboxes.length === 0 ? (
        <MailboxEmptyState onAdd={() => setAddOpen(true)} />
      ) : filteredMailboxes.length === 0 ? (
        <Box className="mailbox-empty-state flex min-h-[200px] flex-col items-center justify-center p-8 text-center">
          <Typography variant="h6" className="font-bold">
            No matching mailboxes
          </Typography>
          <Typography variant="body2" color="text.secondary" className="mt-2 max-w-sm">
            Try a different search or filter.
          </Typography>
          <Button
            variant="outlined"
            onClick={handleClearFilters}
            className="mt-4 rounded-2xl normal-case"
          >
            Clear filters
          </Button>
        </Box>
      ) : viewMode === 'list' ? (
        <Stack spacing={1}>
          <MailboxListHeader />
          {filteredMailboxes.map((mailbox) => (
            <MailboxListRow
              key={mailbox.id}
              mailbox={mailbox}
              href={mailboxHref(mailbox.id)}
              connectionHref={mailboxConnectionHref(mailbox.id)}
              isSaving={savingMailboxId === mailbox.id}
              onDeliverabilityChange={(enabled) =>
                void handleDeliverabilityChange(mailbox.id, enabled)
              }
            />
          ))}
        </Stack>
      ) : (
        <Grid container spacing={2.5}>
          {filteredMailboxes.map((mailbox) => (
            <Grid key={mailbox.id} size={{ xs: 12, md: 6, xl: 4 }}>
              <MailboxCard
                mailbox={mailbox}
                href={mailboxHref(mailbox.id)}
                connectionHref={mailboxConnectionHref(mailbox.id)}
                isSaving={savingMailboxId === mailbox.id}
                onDeliverabilityChange={(enabled) =>
                  void handleDeliverabilityChange(mailbox.id, enabled)
                }
              />
            </Grid>
          ))}
        </Grid>
      )}

      <AddMailboxDialog
        open={addOpen}
        isSaving={isSaving}
        oauthPrefill={oauthPrefill}
        onClose={() => {
          setAddOpen(false);
          setOauthPrefill(null);
        }}
        onCreate={handleCreate}
      />
    </Stack>
  );
}
