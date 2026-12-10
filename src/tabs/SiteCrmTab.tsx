/**
 * CRM — a tab in Flow's own Edit site panel, after Basic.
 *
 * Registered with `sdk.registerTab({ zone: 'form-tabs', formType: 'site', … })`
 * in `App.tsx` (flow-sdk 0.4.2, Flow 46.0+). It links the site to an Example
 * CRM account, and saves with the panel's own Save: there is no button here.
 *
 * `context.pageContext` is a `FormTabContext`, and its `registerFormHooks` is
 * how the tab joins the panel's Save:
 *
 *  - `onValidate` runs before Flow saves the site. Turning sync on without an
 *    account is refused: the tab marks its field and returns why, and the panel
 *    shows that message and does not save.
 *  - `onSave` runs after Flow has saved the site. Here it is a mock write to
 *    the CRM, logged to the console. A throw reads as "saved, but the app's
 *    part was not", and never rolls the site back, so it must be idempotent.
 *  - `isDirty` tells the panel this tab holds edits its Save would write, so
 *    leaving the panel asks "Discard unsaved changes?" as it does for the
 *    panel's own fields.
 *
 * A form tab mounts, hidden, when the panel opens and stays mounted until it
 * closes, so its hooks run at Save even if the user never opened the tab.
 */
import type {
  ExtensionComponentProps,
  FormTabContext,
} from '@netsapiens/flow-sdk';
import { useEffect, useRef, useState } from 'react';

import { MOCK_CRM_DIRECTORY } from '../mocks/crm';

interface SiteCrmLink {
  account: string;
  sync: boolean;
}

const UNLINKED: SiteCrmLink = { account: '', sync: false };

/**
 * Links saved this session, by site. Module scope, so reopening the panel shows
 * what was saved (the tab unmounts when the panel closes). A real app keeps
 * this in its own backend.
 */
const SAVED = new Map<string, SiteCrmLink>();

/** The accounts Example CRM knows: every company in its directory, once. */
const ACCOUNTS = [
  ...new Set(
    Object.values(MOCK_CRM_DIRECTORY)
      .map((record) => record.company)
      .filter((company) => company && company !== '—'),
  ),
].sort();

const same = (a: SiteCrmLink, b: SiteCrmLink) =>
  a.account === b.account && a.sync === b.sync;

export function SiteCrmTab({ context }: ExtensionComponentProps) {
  const { Stack, Typography, Select, Switch, FormControlLabel, Alert } =
    context.ui ?? {};
  const page = context.pageContext as FormTabContext | undefined;
  const site = page?.entityId === undefined ? '' : String(page.entityId);
  const saved = SAVED.get(site) ?? UNLINKED;

  const [draft, setDraft] = useState<SiteCrmLink>(saved);
  // Errors show once Save has been tried, as on Flow's own fields.
  const [tried, setTried] = useState(false);
  const accountError =
    draft.sync && !draft.account
      ? 'Pick the CRM account to sync this site with'
      : undefined;

  // The hooks read the latest draft through a ref, so they are registered
  // once rather than every keystroke.
  const latest = useRef({ draft, saved, site });
  latest.current = { draft, saved, site };

  const registerFormHooks = page?.registerFormHooks;
  useEffect(
    () =>
      registerFormHooks?.({
        onValidate: () => {
          const { draft: now } = latest.current;
          if (now.sync && !now.account) {
            setTried(true);
            return 'Pick the CRM account to sync this site with, or turn sync off.';
          }
          return undefined;
        },
        onSave: ({ entityId }) => {
          const { draft: now } = latest.current;
          const key = entityId === undefined ? '' : String(entityId);
          // Mock write-back: a real app POSTs to its own backend here.
          console.info('[Example CRM] → PUT /sites/%s/link', key, now);
          SAVED.set(key, now);
        },
        isDirty: () => !same(latest.current.draft, latest.current.saved),
      }),
    [registerFormHooks],
  );

  if (!Stack || !Typography || !Select) return null;

  // A read-only panel hands no registerFormHooks: show the link, change nothing.
  const readOnly = !registerFormHooks;

  return (
    <Stack spacing={2} data-testid='sdk-demo-tab-site-crm'>
      <Typography variant='body2' color='text.secondary'>
        Link this site to an Example CRM account. Saved with the panel's own
        Save. Example data.
      </Typography>

      <Select
        label='CRM account'
        labelPlacement='above'
        fullWidth
        required={draft.sync}
        disabled={readOnly}
        value={draft.account}
        placeholder='Not linked'
        options={[
          { value: '', label: 'Not linked' },
          ...ACCOUNTS.map((company) => ({ value: company, label: company })),
        ]}
        error={tried && !!accountError}
        helperText={tried ? accountError : undefined}
        onChange={(e: { target: { value: unknown } }) =>
          setDraft((d) => ({ ...d, account: String(e.target.value ?? '') }))
        }
      />

      {Switch && FormControlLabel ? (
        <FormControlLabel
          label="Sync this site's users to the account as CRM contacts"
          control={
            <Switch
              checked={draft.sync}
              disabled={readOnly}
              onChange={(_e: unknown, checked: boolean) =>
                setDraft((d) => ({ ...d, sync: checked }))
              }
            />
          }
        />
      ) : null}

      {!same(draft, saved) && Alert ? (
        <Alert severity='info'>
          Saved with the site. Leaving without saving asks first.
        </Alert>
      ) : null}
    </Stack>
  );
}

export default SiteCrmTab;
