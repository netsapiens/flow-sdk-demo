/**
 * One user's (mock) CRM record, opened in the host's side panel from the CRM
 * Sync page. The panel renders outside the page's FlowContextProvider, so it
 * draws from the `context` the host hands it, never from a prop-drilled `ui`.
 *
 * The page passes the row and the link toggle in through a closure; the panel
 * itself holds no state. Toggling closes it, so it never shows a stale row.
 *
 * Its buttons are declared, not drawn: Close, then Link to CRM (or Unlink, in
 * the danger colour) as the main action, in the footer Flow draws for it.
 */
import type { SidePanelContentProps } from '@netsapiens/flow-sdk';
import { useEffect } from 'react';

import type { CrmRecord } from '../mocks/crm';
import { closeAction } from './footerActions';

export interface CrmPanelRow {
  displayName: string;
  extension: string;
  /** Present when the user is linked to a CRM account. */
  record?: CrmRecord;
}

interface CrmRecordPanelProps extends SidePanelContentProps {
  row: CrmPanelRow;
  onToggleLink: () => void;
}

export function CrmRecordPanel({
  context,
  setActions,
  row,
  onToggleLink,
}: CrmRecordPanelProps) {
  const { Stack, Typography, Chip, Divider, Alert } = context.ui ?? {};
  const linked = Boolean(row.record);

  useEffect(() => {
    setActions?.([
      closeAction(context),
      {
        id: 'toggle-link',
        label: linked ? 'Unlink' : 'Link to CRM',
        intent: linked ? 'danger' : 'primary',
        onClick: ({ close }) => {
          onToggleLink();
          close();
        },
      },
    ]);
  }, [setActions, context, linked, onToggleLink]);

  if (!Stack || !Typography) return null;

  return (
    <Stack spacing={2} sx={{ p: 2 }}>
      <Stack spacing={0.5}>
        <Typography variant='h6'>{row.displayName}</Typography>
        <Typography variant='body2' color='text.secondary'>
          Extension {row.extension}
        </Typography>
      </Stack>

      {Divider ? <Divider /> : null}

      {row.record ? (
        <Stack spacing={1}>
          <Stack direction='row' spacing={1} alignItems='center'>
            <Typography variant='subtitle2'>CRM account</Typography>
            {Chip ? (
              <Chip size='small' color='primary' label={row.record.company} />
            ) : (
              <Typography variant='body2'>{row.record.company}</Typography>
            )}
          </Stack>
          <Typography variant='body2'>
            Last contact: {row.record.lastContact} · {row.record.callCount}{' '}
            calls
          </Typography>
          {row.record.notes ? (
            <Typography variant='body2' color='text.secondary'>
              {row.record.notes}
            </Typography>
          ) : null}
        </Stack>
      ) : Alert ? (
        <Alert severity='info'>Not linked to a CRM account.</Alert>
      ) : (
        <Typography variant='body2'>Not linked to a CRM account.</Typography>
      )}

      <Typography variant='caption' color='text.secondary'>
        Example data: linking is kept on this page only and resets when you
        change domain.
      </Typography>
    </Stack>
  );
}
