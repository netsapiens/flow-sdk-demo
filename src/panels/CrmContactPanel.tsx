/**
 * CRM contact side-panel content — the far end of one call, as the CRM sees it.
 *
 * Opened from the Call Logs row action (see `extensions/OpenInCrmAction.tsx`).
 * Flow knows the number and whatever caller-ID name the switch recorded; it does
 * not know the company, when the account was last spoken to, how often they
 * call, or what the account team noted. That is the CRM's data, and putting it
 * one click from the call log is the point of the example.
 *
 * Two states:
 *  - **Match** — the record from `mocks/crm.ts`, looked up under every spelling
 *    of the number (`findCrmRecord`), so `sip:2364@host` and `+15551234567`
 *    both resolve.
 *  - **No match** — a "Create contact" form that saves a real Flow contact,
 *    through the host's authenticated API proxy: `POST /domains/{domain}/users/
 *    {ext}/contacts` for the user's own contacts, or `/users/domain/contacts`
 *    for the domain's shared ones (the server stamps it shared from that path
 *    segment, exactly as Flow's own Add contact form does). The panel then
 *    shows the new contact, and remembers it for the rest of the session.
 *
 * Its buttons are declared in the footer Flow draws (`setActions`), not drawn
 * in the body: Open Example CRM and Close, and while the form shows, Create
 * contact as the main action. Create follows Flow's form rule: it stays
 * enabled, `onValidate` marks Name as required and stops the save while it is
 * empty, and a save the API refuses throws, so Flow shows why above the
 * buttons and the panel stays open.
 */
import type { SidePanelContentProps } from '@netsapiens/flow-sdk';
import { useCallback, useEffect, useState } from 'react';

import type { CrmRecord } from '../mocks/crm';
import type { CallParty } from '../services/callParty';
import { appApi, appUserExtension } from '../integration/appSdk';
import { crmLookupKeys, findCrmRecord } from '../mocks/crm';
import { closeAction, openCrmAction } from './footerActions';

/**
 * Contacts created from this panel, keyed by the first lookup key of the
 * number. Module scope, so reopening the panel shows the contact just saved
 * (it outlives the panel component, which unmounts on close) without a lookup.
 */
const CREATED = new Map<string, CrmRecord>();

function resolve(number: string): CrmRecord | undefined {
  if (!number) return undefined;
  const hit = findCrmRecord(number);
  if (hit) return hit.record;
  for (const key of crmLookupKeys(number)) {
    const made = CREATED.get(key);
    if (made) return made;
  }
  return undefined;
}

/** The API's limit on a contact's notes. */
const NOTES_MAX = 256;

interface CrmContactPanelProps extends SidePanelContentProps {
  party: CallParty;
}

export function CrmContactPanel({
  context,
  setActions,
  party,
}: CrmContactPanelProps) {
  const { Stack, Typography, Divider, Chip, Alert, TextField, RadioGroup } =
    context.ui ?? {};
  const [record, setRecord] = useState(() => resolve(party.number));
  // On a CRM match the save form starts from the CRM's record, so saving the
  // caller to Flow is one click; otherwise from the row's caller-ID name.
  const [name, setName] = useState(() => record?.name ?? party.name);
  const [company, setCompany] = useState(() =>
    record && record.company !== '—' ? record.company : '',
  );
  const [notes, setNotes] = useState(() =>
    (record?.notes ?? '').slice(0, NOTES_MAX),
  );
  const [saveTo, setSaveTo] = useState<'personal' | 'shared'>('personal');
  // Errors show once Create has been tried, as on Flow's own forms.
  const [tried, setTried] = useState(false);
  /** Where the contact went, once saved; the form gives way to this. */
  const [saved, setSaved] = useState('');
  // Saved from this panel earlier in the session: it is in Flow already, so
  // offering the form again would only make a duplicate.
  const [savedBefore] = useState(() =>
    crmLookupKeys(party.number).some((key) => CREATED.has(key)),
  );

  // Personal contacts belong to the signed-in user, so they need an extension;
  // shared ones go to the domain being managed, else the user's own.
  const ownExtension = appUserExtension.current;
  const sharedDomain = context.managing || context.user.domain;
  const canSavePersonal = !!ownExtension;
  const target =
    saveTo === 'personal' && canSavePersonal ? 'personal' : 'shared';

  const nameError = name.trim() ? undefined : 'Enter a name';

  /**
   * Saves the contact. Throws when it cannot: Flow shows the message above the
   * footer buttons and keeps the panel open, so the user can fix it and retry.
   */
  const create = useCallback(async () => {
    const api = appApi.current;
    if (!api)
      throw new Error('The host has not handed this app its API client.');
    const domain = target === 'personal' ? context.user.domain : sharedDomain;
    // The literal user segment `domain` is what makes a contact shared.
    const user = target === 'personal' ? ownExtension! : 'domain';
    const [first = '', ...rest] = name.trim().split(/\s+/);
    await api.post(
      `/domains/${encodeURIComponent(domain)}/users/${encodeURIComponent(user)}/contacts`,
      {
        domain,
        'name-first-name': first,
        'name-last-name': rest.join(' '),
        company: company.trim(),
        notes: notes.trim(),
        'phonenumber-work': party.number,
        groups: [],
      },
    );
    const made: CrmRecord = {
      name: name.trim() || party.number,
      company: company.trim() || '—',
      lastContact: 'Just now',
      notes:
        notes.trim() ||
        (target === 'personal'
          ? 'Saved to your Flow contacts from a Call Logs row.'
          : `Saved to the shared contacts of ${domain} from a Call Logs row.`),
      callCount: 1,
    };
    // Every save is remembered, matched caller or not: reopening the panel
    // must not offer the form again, since a second save posts a second
    // Flow contact. A CRM match keeps showing the CRM's record; a new
    // contact becomes the record, so reopening the panel shows it.
    CREATED.set(crmLookupKeys(party.number)[0], record ?? made);
    if (!record) setRecord(made);
    setSaved(
      target === 'personal'
        ? 'Saved to My contacts.'
        : `Saved to the shared contacts of ${domain}.`,
    );
  }, [
    target,
    context.user.domain,
    sharedDomain,
    ownExtension,
    name,
    company,
    notes,
    party.number,
    record,
  ]);

  // The form is offered on a match too: the demo saves the caller to Flow
  // either way. Not once saved, here or earlier in the session.
  const formShown = Boolean(
    party.number && !saved && !savedBefore && TextField,
  );

  // The footer Flow draws. Re-declared whenever what Create reads changes, so
  // it always saves the current values.
  useEffect(() => {
    setActions?.([
      ...openCrmAction(context),
      closeAction(context),
      ...(formShown
        ? [
            {
              id: 'create',
              label: record ? 'Save to Flow contacts' : 'Create contact',
              intent: 'primary' as const,
              // Mark the field, then say whether the save may go ahead.
              onValidate: () => {
                setTried(true);
                return nameError ? false : undefined;
              },
              onClick: create,
            },
          ]
        : []),
    ]);
  }, [setActions, context, formShown, record, nameError, create]);

  if (!Stack || !Typography) return null;

  const facts: [string, string][] = record
    ? [
        ['Company', record.company],
        ['Last contact', record.lastContact],
        ['Calls logged', String(record.callCount)],
        ['Number', party.number],
      ]
    : [];

  return (
    <Stack spacing={2}>
      <Stack direction='row' spacing={1} alignItems='center' flexWrap='wrap'>
        <Typography variant='body2' color='text.secondary'>
          {party.direction} call · {party.number || 'no number on this row'}
        </Typography>
        {/* Says plainly that none of this came from Flow or a real CRM. */}
        {Chip ? (
          <Chip size='small' variant='outlined' label='Example data' />
        ) : null}
      </Stack>

      {Divider && <Divider />}

      {record ? (
        <>
          <Stack spacing={0.5}>
            <Typography variant='h6'>{record.name}</Typography>
            <Typography variant='body2' color='text.secondary'>
              {record.company}
            </Typography>
          </Stack>

          <Stack spacing={1.5}>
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
                <Typography
                  variant='body2'
                  fontWeight={600}
                  sx={{ textAlign: 'right' }}
                >
                  {value}
                </Typography>
              </Stack>
            ))}
          </Stack>

          <Stack spacing={0.5}>
            <Typography variant='overline' color='text.secondary'>
              Notes
            </Typography>
            <Typography variant='body2'>{record.notes}</Typography>
          </Stack>
        </>
      ) : (
        <>
          {Alert ? (
            <Alert
              severity='info'
              title='No CRM match'
              message={
                party.number
                  ? `${party.number} is not in the example CRM.`
                  : 'This row carries no number to look up.'
              }
            />
          ) : (
            <Typography variant='body2'>No CRM match</Typography>
          )}
        </>
      )}

      {formShown && TextField ? (
        <Stack spacing={1.5}>
          <Typography variant='subtitle2'>
            {record ? 'Save to Flow contacts' : 'Create contact'}
          </Typography>
          <TextField
            label='Name'
            required
            fullWidth
            value={name}
            error={tried && !!nameError}
            helperText={tried ? nameError : undefined}
            onChange={(e) => setName(e.target.value.slice(0, 80))}
          />
          <TextField
            label='Company'
            fullWidth
            value={company}
            onChange={(e) => setCompany(e.target.value.slice(0, 80))}
          />
          {/* The API caps a contact's notes at 256 characters; longer is a 400. */}
          <TextField
            label='Notes'
            fullWidth
            multiline
            minRows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value.slice(0, NOTES_MAX))}
            helperText={`${notes.length}/${NOTES_MAX}`}
          />
          {RadioGroup ? (
            <RadioGroup
              label='Save to'
              value={target}
              onChange={(e) =>
                setSaveTo(e.target.value as 'personal' | 'shared')
              }
              options={[
                ...(canSavePersonal
                  ? [{ value: 'personal', label: 'My contacts' }]
                  : []),
                {
                  value: 'shared',
                  label: `Shared contacts (${sharedDomain})`,
                },
              ]}
            />
          ) : null}
          <Typography variant='caption' color='text.secondary'>
            Saves a real contact in Flow, with this number as its work phone.
          </Typography>
        </Stack>
      ) : null}

      {saved && Alert ? (
        <Alert severity='success' title='Contact saved' message={saved} />
      ) : null}
    </Stack>
  );
}

export default CrmContactPanel;
