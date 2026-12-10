/**
 * Footer buttons the panels in this folder share.
 *
 * A panel never draws its own Close or Save. It declares them, through the
 * `setActions` Flow hands every panel body beside `close`, and Flow draws them
 * in the panel's sticky footer with its own buttons: a Close is the soft grey,
 * right-aligned Close of Flow's own read-only panels, and a `primary` Save sits
 * where Flow's Submit does. Declare the main action last, as Flow orders them.
 *
 * Flow 46.0+. An older Flow passes no `setActions`, draws no footer, and the
 * panel closes from its header ✕.
 */
import type { ExtensionContext, SidePanelAction } from '@netsapiens/flow-sdk';

/** Close, in Flow's words. No `onClick`: a footer button without one closes the panel. */
export const closeAction = (context: ExtensionContext): SidePanelAction => ({
  id: 'close',
  label: context.t?.('CLOSE') ?? 'Close',
});

/**
 * "Open Example CRM": the CRM's full view lives on a page this app registers.
 * Only where the host can navigate for the panel; nothing otherwise.
 */
export const openCrmAction = (context: ExtensionContext): SidePanelAction[] =>
  context.navigate
    ? [
        {
          id: 'open-crm',
          label: 'Open Example CRM',
          onClick: ({ close }) => {
            close();
            context.navigate?.('/apps/flow-sdk-demo/example-crm');
          },
        },
      ]
    : [];
