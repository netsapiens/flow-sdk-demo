/** Showcase section: Menu and MenuItem (flow-sdk 0.4.2, Flow 46.0+). */
import { useState } from 'react';
import { useFlowContext } from '@netsapiens/flow-sdk';

import { SectionCode } from '../SectionCode';

export default function MenuSection() {
  const { ui } = useFlowContext();
  const { Menu, MenuItem, IconButton, Typography, Stack, Paper } = ui || {};
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [last, setLast] = useState('');
  if (!Paper || !Typography || !Stack || !Menu || !MenuItem || !IconButton)
    return null;
  const pick = (what: string) => () => {
    setLast(what);
    setAnchor(null);
  };

  return (
    <Paper rounded>
      <Typography variant='h5' gutterBottom>
        Menu
      </Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
        A pop-up list of actions, with MUI's keyboard handling kept whole:
        arrows, Home and End, typing to jump, Escape to close. You hold the open
        state; close it in each item.
      </Typography>

      <Stack direction='row' spacing={2} alignItems='center'>
        <IconButton
          icon='mdi:dots-vertical'
          aria-label='More actions'
          onClick={(e: { currentTarget: HTMLElement }) =>
            setAnchor(e.currentTarget)
          }
        />
        <Typography variant='body2' color='text.secondary'>
          {last ? `Picked: ${last}` : 'Nothing picked yet'}
        </Typography>
      </Stack>

      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        aria-label='More actions'
      >
        <MenuItem icon='mdi:pencil' onClick={pick('Edit')}>
          Edit
        </MenuItem>
        <MenuItem icon='mdi:content-copy' onClick={pick('Duplicate')}>
          Duplicate
        </MenuItem>
        <MenuItem icon='mdi:archive-outline' disabled>
          Archive
        </MenuItem>
        <MenuItem icon='mdi:delete' tone='danger' onClick={pick('Delete')}>
          Delete
        </MenuItem>
      </Menu>

      <SectionCode>
        {`const { Menu, MenuItem, IconButton } = flowContext.ui;
const [anchor, setAnchor] = useState<HTMLElement | null>(null);

<IconButton icon='mdi:dots-vertical' aria-label='More actions'
  onClick={(e) => setAnchor(e.currentTarget)} />
<Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}
  aria-label='More actions'>
  <MenuItem icon='mdi:pencil' onClick={() => { edit(); setAnchor(null); }}>Edit</MenuItem>
  <MenuItem icon='mdi:delete' tone='danger' onClick={() => { remove(); setAnchor(null); }}>Delete</MenuItem>
</Menu>`}
      </SectionCode>

      <Typography
        variant='caption'
        color='text.secondary'
        sx={{ mt: 2, display: 'block' }}
      >
        💡 Used in: a ⋮ of actions on a card or a header, a choice that does not
        deserve a page of its own.
      </Typography>
    </Paper>
  );
}
