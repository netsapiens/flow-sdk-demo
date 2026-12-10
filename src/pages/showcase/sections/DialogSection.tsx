/** Showcase section: Dialog (flow-sdk 0.4.2, Flow 46.0+). */
import { useState } from 'react';
import { useFlowContext } from '@netsapiens/flow-sdk';

import { SectionCode } from '../SectionCode';

export default function DialogSection() {
  const { ui } = useFlowContext();
  const { Dialog, Button, Typography, Stack, Paper } = ui || {};
  const [open, setOpen] = useState<'confirm' | 'form' | null>(null);
  if (!Paper || !Typography || !Stack || !Dialog || !Button) return null;
  const close = () => setOpen(null);

  return (
    <Paper rounded>
      <Typography variant='h5' gutterBottom>
        Dialog
      </Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
        A modal that asks one question or holds one short form, laid out as
        Flow's own confirmation dialogs are. Focus moves in, stays in, and
        returns to the button that opened it; Escape closes it.
      </Typography>

      <Stack direction='row' spacing={1}>
        <Button variant='secondary' onClick={() => setOpen('confirm')}>
          Delete a contact…
        </Button>
        <Button variant='secondary' onClick={() => setOpen('form')}>
          Rename…
        </Button>
      </Stack>

      {/* A short confirmation sizes to its text, as Flow's own do. */}
      <Dialog
        open={open === 'confirm'}
        onClose={close}
        fullWidth={false}
        hideCloseButton
        title='Delete contact?'
        actions={
          <>
            <Button variant='secondary' onClick={close}>
              Cancel
            </Button>
            <Button variant='danger' onClick={close}>
              Delete
            </Button>
          </>
        }
      >
        This removes Jordan Lee from your contacts. It cannot be undone.
      </Dialog>

      {/* A form takes the full width, and ignores a stray click outside. */}
      <Dialog
        open={open === 'form'}
        onClose={close}
        disableBackdropClose
        title='Rename queue'
        actions={
          <>
            <Button variant='secondary' onClick={close}>
              Cancel
            </Button>
            <Button onClick={close}>Save</Button>
          </>
        }
      >
        <Typography variant='body2' color='text.secondary'>
          Fields go here: a Dialog's body is yours.
        </Typography>
      </Dialog>

      <SectionCode>
        {`const { Dialog, Button } = flowContext.ui;

<Dialog
  open={open}
  onClose={() => setOpen(false)}
  fullWidth={false}   // a short confirmation sizes to its text
  hideCloseButton
  title='Delete contact?'
  actions={
    <>
      <Button variant='secondary' onClick={() => setOpen(false)}>Cancel</Button>
      <Button variant='danger' onClick={remove}>Delete</Button>
    </>
  }
>
  This removes Jordan Lee from your contacts. It cannot be undone.
</Dialog>`}
      </SectionCode>

      <Typography
        variant='caption'
        color='text.secondary'
        sx={{ mt: 2, display: 'block' }}
      >
        💡 Used in: confirming a delete, a short rename, anything that must be
        answered before going on. For a form of any length, use a side panel.
      </Typography>
    </Paper>
  );
}
