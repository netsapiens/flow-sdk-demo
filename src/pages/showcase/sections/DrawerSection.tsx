/** Showcase section: Drawer (flow-sdk 0.4.2, Flow 46.0+). */
import { useState } from 'react';
import { useFlowContext } from '@netsapiens/flow-sdk';

import { SectionCode } from '../SectionCode';

export default function DrawerSection() {
  const { ui } = useFlowContext();
  const { Drawer, Button, Typography, Stack, Paper } = ui || {};
  const [open, setOpen] = useState(false);
  if (!Paper || !Typography || !Stack || !Drawer || !Button) return null;

  return (
    <Paper rounded>
      <Typography variant='h5' gutterBottom>
        Drawer
      </Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
        Flow's own side panel, owned by your page: it docks beside the
        communication rail as Flow's panels do, rather than sliding over it. The
        footer is pinned; put the panel's buttons there.
      </Typography>

      <Button variant='secondary' onClick={() => setOpen(true)}>
        Open a drawer
      </Button>

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title='Queue details'
        subtitle='Front desk'
        width='md'
        footer={
          <Stack direction='row' justifyContent='flex-end'>
            <Button variant='secondary' onClick={() => setOpen(false)}>
              Close
            </Button>
          </Stack>
        }
      >
        <Typography variant='body2'>
          The body scrolls; the header and the footer stay put.
        </Typography>
      </Drawer>

      <SectionCode>
        {`const { Drawer, Button } = flowContext.ui;

<Drawer
  open={open}
  onClose={() => setOpen(false)}
  title='Queue details'
  subtitle='Front desk'
  width='md'          // 'sm' | 'md' | 'lg' (default) | 'xl'
  footer={<Button variant='secondary' onClick={() => setOpen(false)}>Close</Button>}
>
  {body}
</Drawer>

// Not tied to a page? sdk.openSidePanel({ component, actions }) opens the same
// panel and draws its footer buttons for you.`}
      </SectionCode>

      <Typography
        variant='caption'
        color='text.secondary'
        sx={{ mt: 2, display: 'block' }}
      >
        💡 Used in: a record's details beside the list it came from, a settings
        panel your page opens.
      </Typography>
    </Paper>
  );
}
