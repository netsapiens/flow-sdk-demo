import type {
  ExtensionAction,
  ExtensionActionContext,
  SidePanelContentProps,
} from '@netsapiens/flow-sdk';

import { appSdk } from '../integration/appSdk';
import { markPanel } from '../integration/panelMarker';
import { CrmContactPanel } from '../panels/CrmContactPanel';
import { CRM_ICON } from '../panels/CrmSearchPanel';
import { externalParty } from '../services/callParty';

/**
 * Open in CRM — a row action on Call Logs.
 * Zone: `table-row-actions` — one button per row, beside the host's own.
 *
 * The host already ships a "Show details" row action that opens its full call
 * drawer (legs, quality, recordings), so an app button that re-displays the
 * row's from/to/duration would teach the SDK as a way to rebuild Flow. This one
 * does what Flow cannot: it takes the row's **far end** — the caller on an
 * inbound or missed call, the dialled number on an outbound one — and looks it
 * up in a system Flow has no knowledge of, here the mock CRM in `mocks/crm.ts`.
 * A hit shows the contact as the CRM knows it; a miss offers to create one.
 *
 * Declared, not rendered: the host draws the button, inline when the row has a
 * slot free and in the row's ⋮ when it does not, with this icon and label in
 * both places. A row action registered as a component is drawn as-is, which in
 * the menu means a bare icon unless it has a label. The row arrives in
 * `pageContext`, and the panel opens through the app's own SDK handle, as
 * "Analyze calls" does (see `integration/appSdk.ts`).
 */

function openInCrm({ pageContext }: ExtensionActionContext) {
  const row = (pageContext as { row?: Record<string, unknown> } | undefined)
    ?.row;
  if (!row) return;
  // Resolve the party once, at click time, so the panel is about the row the
  // user pressed even if the grid re-renders underneath it.
  const party = externalParty(row);
  const Panel = (props: SidePanelContentProps) => (
    <CrmContactPanel {...props} party={party} />
  );
  appSdk.current?.openSidePanel({
    title: party.name || party.number || 'Unknown party',
    subtitle: 'Example CRM · opened from a Call Logs row',
    width: 'sm',
    icon: CRM_ICON,
    component: markPanel('crm-contact', Panel),
  });
}

export const openInCrmActions: ExtensionAction[] = [
  {
    id: 'open-in-crm',
    label: 'Open in CRM',
    icon: CRM_ICON,
    tooltip: 'Look up the far end of this call in Example CRM',
    // The id the component version carried, so the e2e suite's contract holds.
    'data-testid': 'sdk-demo-ext-open-in-crm',
    onClick: openInCrm,
  },
];
