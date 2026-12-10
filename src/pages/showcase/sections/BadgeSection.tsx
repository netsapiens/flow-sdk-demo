/** Showcase section: Badge (flow-sdk 0.4.2, Flow 46.0+). */
import { useFlowContext } from '@netsapiens/flow-sdk';

import { SectionCode } from '../SectionCode';

export default function BadgeSection() {
  const { ui } = useFlowContext();
  const { Badge, Icon, Typography, Stack, Paper } = ui || {};
  if (!Paper || !Typography || !Stack || !Badge || !Icon) return null;

  return (
    <Paper rounded>
      <Typography variant='h5' gutterBottom>
        Badge
      </Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
        A count or a dot on the corner of an icon. The colour is a role, so it
        follows the light and dark themes. Label it: a screen reader cannot see
        a number on a corner. For a count beside a word, use a Chip.
      </Typography>

      <Stack direction='row' spacing={4} alignItems='center'>
        <Badge count={4} aria-label='4 unread messages'>
          <Icon icon='mdi:email-outline' />
        </Badge>
        <Badge count={120} max={99} tone='error' aria-label='120 failed syncs'>
          <Icon icon='mdi:sync-alert' />
        </Badge>
        <Badge dot tone='success' aria-label='Connected'>
          <Icon icon='mdi:lan-connect' />
        </Badge>
      </Stack>

      <SectionCode>
        {`const { Badge, Icon } = flowContext.ui;

<Badge count={4} aria-label='4 unread messages'>
  <Icon icon='mdi:email-outline' />
</Badge>
<Badge count={120} max={99} tone='error' aria-label='120 failed syncs'>…</Badge>
<Badge dot tone='success' aria-label='Connected'>…</Badge>`}
      </SectionCode>

      <Typography
        variant='caption'
        color='text.secondary'
        sx={{ mt: 2, display: 'block' }}
      >
        💡 Used in: unread counts on an icon, a status dot on an avatar or a
        connection.
      </Typography>
    </Paper>
  );
}
