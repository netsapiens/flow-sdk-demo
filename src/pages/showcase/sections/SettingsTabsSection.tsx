/** Showcase section: SettingsTabs (flow-sdk 0.4.2, Flow 46.0+). */
import { useFlowContext } from '@netsapiens/flow-sdk';

import { SectionCode } from '../SectionCode';

export default function SettingsTabsSection() {
  const { ui } = useFlowContext();
  const { SettingsTabs, Typography, Paper } = ui || {};
  if (!Paper || !Typography || !SettingsTabs) return null;

  return (
    <Paper rounded>
      <Typography variant='h5' gutterBottom>
        SettingsTabs
      </Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
        The rail of sections beside the open one, as on Flow's own settings
        pages (Domain Settings, Account Profile): the same pills, headings,
        filter box and narrow-screen layout. Keep the selection yourself if it
        must survive a re-render; the address bar is the host's.
      </Typography>

      <SettingsTabs
        title='Example CRM'
        items={[
          {
            slug: 'connection',
            label: 'Connection',
            icon: 'mdi:lan-connect',
            content: (
              <Typography variant='body2'>
                Connected to Example CRM as demo@example.com.
              </Typography>
            ),
          },
          {
            slug: 'mapping',
            label: 'Field mapping',
            icon: 'mdi:swap-horizontal',
            count: 12,
            content: <Typography variant='body2'>12 fields mapped.</Typography>,
          },
          {
            slug: 'sync',
            label: 'Sync',
            icon: 'mdi:sync',
            content: (
              <Typography variant='body2'>Every fifteen minutes.</Typography>
            ),
          },
        ]}
      />

      <SectionCode>
        {`const { SettingsTabs } = flowContext.ui;

<SettingsTabs
  title='Example CRM'
  items={[
    { slug: 'connection', label: 'Connection', icon: 'mdi:lan-connect', content: <Connection /> },
    { slug: 'mapping', label: 'Field mapping', count: 12, content: <Mapping /> },
    { slug: 'sync', label: 'Sync', content: <Sync /> },
  ]}
/>`}
      </SectionCode>

      <Typography
        variant='caption'
        color='text.secondary'
        sx={{ mt: 2, display: 'block' }}
      >
        💡 Used in: an app's settings page with several groups of options.
      </Typography>
    </Paper>
  );
}
