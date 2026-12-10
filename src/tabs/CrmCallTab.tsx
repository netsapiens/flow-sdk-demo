/**
 * CRM — a tab in the communication rail, beside Phone, Inbox, Chat and Meet.
 *
 * Registered with `sdk.registerTab({ zone: 'comm-rail-tabs', … })` in
 * `App.tsx` (flow-sdk 0.4.2, Flow 46.0+). The rail is on every page, so the tab
 * is not route-scoped: it is where an agent looks while on a call, whatever
 * page they are on.
 *
 * What it shows is the call the user is dealing with, as Example CRM knows it.
 * The host hands the tab `context.pageContext.call` (`CallTabContext`): the
 * call ringing in first, then the one up, or `null` with none. A known caller
 * shows their CRM record; an unknown one offers the same "Create contact" panel
 * the Call Logs row action opens.
 *
 * The tab unmounts when the user switches to another rail tab, so it keeps no
 * state of its own: everything is derived from the call on each render.
 */
import type {
  CallTabContext,
  ExtensionComponentProps,
} from '@netsapiens/flow-sdk';
import { useSidePanel } from '@netsapiens/flow-sdk';

import { findCrmRecord } from '../mocks/crm';
import { CrmContactPanel } from '../panels/CrmContactPanel';
import { CRM_ICON, CrmSearchPanel } from '../panels/CrmSearchPanel';

export function CrmCallTab({ context }: ExtensionComponentProps) {
  const { Stack, Typography, Chip, Button, Alert, Divider } = context.ui ?? {};
  const { open } = useSidePanel(context);
  const call =
    (context.pageContext as CallTabContext | undefined)?.call ?? null;

  if (!Stack || !Typography) return null;

  const findContact = () =>
    open({
      title: 'Example CRM',
      subtitle: 'Opened from the rail',
      width: 'sm',
      icon: CRM_ICON,
      component: CrmSearchPanel,
    });

  if (!call) {
    return (
      <Stack spacing={2} sx={{ p: 2 }} data-testid='sdk-demo-tab-crm'>
        <Typography variant='subtitle1' fontWeight={600}>
          Example CRM
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          No call right now. When one rings or is up, the caller's CRM record
          shows here.
        </Typography>
        {Button ? (
          <Button variant='secondary' onClick={findContact}>
            Find a contact
          </Button>
        ) : null}
      </Stack>
    );
  }

  const number = call.callerInfo.phone ?? '';
  const name = call.callerInfo.name ?? '';
  const hit = number ? findCrmRecord(number) : undefined;
  const record = hit?.record;
  const openContact = () =>
    open({
      title: name || number || 'Unknown caller',
      subtitle: 'Example CRM · opened from the rail',
      width: 'sm',
      icon: CRM_ICON,
      component: (props) => (
        <CrmContactPanel
          {...props}
          party={{
            number,
            name,
            direction: call.direction === 'inbound' ? 'Inbound' : 'Outbound',
          }}
        />
      ),
    });

  return (
    <Stack spacing={2} sx={{ p: 2 }} data-testid='sdk-demo-tab-crm'>
      <Stack direction='row' spacing={1} alignItems='center' flexWrap='wrap'>
        <Typography variant='body2' color='text.secondary'>
          {call.direction === 'inbound' ? 'Inbound' : 'Outbound'} ·{' '}
          {call.status}
        </Typography>
        {Chip ? (
          <Chip size='small' variant='outlined' label='Example data' />
        ) : null}
      </Stack>

      {record ? (
        <>
          <Stack spacing={0.5}>
            <Typography variant='h6'>{record.name}</Typography>
            <Typography variant='body2' color='text.secondary'>
              {record.company}
            </Typography>
          </Stack>
          {Chip && (record.tier === 'vip' || record.opportunity) ? (
            <Stack direction='row' spacing={0.5} flexWrap='wrap' useFlexGap>
              {record.tier === 'vip' ? (
                <Chip size='small' color='warning' label='VIP' />
              ) : null}
              {record.opportunity ? (
                <Chip
                  size='small'
                  variant='outlined'
                  color='primary'
                  label={`${record.opportunity.name} · ${record.opportunity.stage}`}
                />
              ) : null}
            </Stack>
          ) : null}
          {Divider ? <Divider /> : null}
          <Stack spacing={1}>
            {(
              [
                ['Number', number],
                ['Last contact', record.lastContact],
                ['Calls logged', String(record.callCount)],
              ] as const
            ).map(([label, value]) => (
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
          {record.notes ? (
            <Typography variant='body2'>{record.notes}</Typography>
          ) : null}
        </>
      ) : Alert ? (
        <Alert
          severity='info'
          title='Not in Example CRM'
          message={`${name || number || 'This caller'} has no CRM record.`}
        />
      ) : (
        <Typography variant='body2'>Not in Example CRM.</Typography>
      )}

      {Button ? (
        <Button
          variant={record ? 'secondary' : 'primary'}
          onClick={openContact}
        >
          {record ? 'Open in CRM panel' : 'Create contact'}
        </Button>
      ) : null}
    </Stack>
  );
}

export default CrmCallTab;
