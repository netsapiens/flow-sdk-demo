/**
 * Log note — side-panel content opened from a row of the Live call console
 * (`widgets/LiveCallsWidget.tsx`).
 *
 * The console's per-call action, and the half of a CRM integration a host can
 * never offer: writing something BACK to the partner's system while the call
 * is still live. The panel shows what Example CRM knows about the caller (tier,
 * open deal, last contact, the account's own notes), takes a note, and "saves"
 * it — a mock write-back that logs the request a real integration would make,
 * the same way `services/callEnrichment.ts` logs its lookup. A caller the CRM
 * does not know gets a lead instead of an activity.
 *
 * Opened through the host's side panel (`useSidePanel(context).open`), so it
 * receives `{ context, close, setActions }` like every panel body, plus the
 * call the row closed over.
 *
 * Its Save follows Flow's form rule, the way a Flow panel's Submit does: the
 * button is declared in the footer Flow draws (`setActions`), it stays enabled,
 * and it validates on click. `onValidate` marks the note (required, with its
 * error under the field) and stops the save while it is empty; Flow then shows
 * "Some fields need attention before saving." above the buttons and moves focus
 * to the note. Once saved, the footer is just Close.
 */
import type { SidePanelContentProps } from '@netsapiens/flow-sdk';
import { useEffect, useState } from 'react';

import type { CallerInfo } from '../services/callEnrichment';
import { formatDealValue } from '../mocks/crm';
import { closeAction } from './footerActions';

const VENDOR_NAME = 'Example CRM';
const VENDOR_CRM_BASE_URL = 'https://app.example-crm.example';

interface LogNotePanelProps extends SidePanelContentProps {
  call: CallerInfo;
}

/** The other party's number: the side of the call that is not the user's. */
const partyOf = (call: CallerInfo) =>
  call.direction === 'inbound' ? call.from : call.to;

/**
 * The write-back. In production this is an authenticated POST to the vendor
 * CRM with the token `auth.requestRemoteAuth` brokered; here it is logged, and
 * resolves as if the CRM accepted it.
 */
function writeBack(call: CallerInfo, note: string): void {
  const known = Boolean(call.company);
  const url = `${VENDOR_CRM_BASE_URL}/api/${known ? 'activities' : 'leads'}`;
  const body = known
    ? { type: 'call-note', phone: partyOf(call), callId: call.callId, note }
    : { source: 'Flow call', phone: partyOf(call), callId: call.callId, note };
  console.groupCollapsed(
    `[${VENDOR_NAME}] ${known ? 'Call note' : 'New lead'} for ${partyOf(call)}`,
  );
  console.info('→ POST', url, body);
  console.info('← 201 Created (mock)');
  console.groupEnd();
}

export function LogNotePanel({ context, setActions, call }: LogNotePanelProps) {
  const { Alert, Chip, Divider, Stack, TextField, Typography } =
    context.ui ?? {};
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState(false);
  // Errors show once Save has been tried, as on Flow's own forms: an empty
  // field is not an error before the user has had the chance to fill it.
  const [tried, setTried] = useState(false);
  const known = Boolean(call.company);
  const noteError = note.trim() ? undefined : 'Write a note to save';

  // The footer Flow draws. Re-declared whenever what the handlers read changes,
  // so Save always sees the current note.
  useEffect(() => {
    if (saved) {
      setActions?.([closeAction(context)]);
      return;
    }
    setActions?.([
      { id: 'cancel', label: context.t?.('CANCEL') ?? 'Cancel' },
      {
        id: 'save',
        label: known ? 'Save to CRM' : 'Create lead',
        intent: 'primary',
        // Mark the field, then say whether the save may go ahead. `false`
        // stops it with Flow's own "Some fields need attention" notice.
        onValidate: () => {
          setTried(true);
          return noteError ? false : undefined;
        },
        onClick: () => {
          writeBack(call, note.trim());
          setSaved(true);
        },
      },
    ]);
  }, [setActions, context, saved, known, noteError, call, note]);

  if (!Stack || !Typography || !TextField) return null;

  const facts: [string, string][] = known
    ? [
        ['Contact', call.callerName ?? '—'],
        ['Number', partyOf(call)],
        ['Last contact', call.lastContact ?? '—'],
        ['Calls on record', String(call.callCount ?? 0)],
      ]
    : [['Number', partyOf(call)]];

  return (
    <Stack spacing={2}>
      {known ? (
        <Stack spacing={1}>
          <Typography variant='subtitle1' fontWeight={600}>
            {call.company}
          </Typography>
          {Chip && (call.tier === 'vip' || call.opportunity) ? (
            <Stack direction='row' spacing={0.5} flexWrap='wrap' useFlexGap>
              {call.tier === 'vip' ? (
                <Chip size='small' color='warning' label='VIP' />
              ) : null}
              {call.opportunity ? (
                <Chip
                  size='small'
                  variant='outlined'
                  color='primary'
                  label={`${call.opportunity.name} · ${formatDealValue(call.opportunity.value)} · ${call.opportunity.stage}`}
                />
              ) : null}
            </Stack>
          ) : null}
          {call.notes ? (
            <Typography variant='body2' color='text.secondary'>
              {call.notes}
            </Typography>
          ) : null}
        </Stack>
      ) : Alert ? (
        <Alert severity='info'>
          {VENDOR_NAME} has no record for this caller. Saving creates a lead
          with this note on it.
        </Alert>
      ) : null}

      <Stack spacing={1}>
        {facts.map(([label, value]) => (
          <Stack
            key={label}
            direction='row'
            justifyContent='space-between'
            spacing={2}
          >
            <Typography variant='body2' color='text.secondary'>
              {label}
            </Typography>
            <Typography variant='body2' fontWeight={600}>
              {value}
            </Typography>
          </Stack>
        ))}
      </Stack>

      {Divider ? <Divider /> : null}

      <TextField
        label='Note'
        required
        fullWidth
        multiline
        minRows={4}
        value={note}
        disabled={saved}
        error={tried && !!noteError}
        helperText={tried ? noteError : undefined}
        onChange={(e) => setNote(e.target.value.slice(0, 2000))}
      />

      {saved && Alert ? (
        <Alert severity='success'>
          {known
            ? `Written to ${call.company} in ${VENDOR_NAME} (mock — the request is in the browser console).`
            : `Lead created in ${VENDOR_NAME} (mock — the request is in the browser console).`}
        </Alert>
      ) : null}
    </Stack>
  );
}

export default LogNotePanel;
