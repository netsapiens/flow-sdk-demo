/** Showcase section: Snackbar (flow-sdk 0.4.2, Flow 46.0+). */
import { useState } from 'react';
import { useFlowContext } from '@netsapiens/flow-sdk';

import { SectionCode } from '../SectionCode';

export default function SnackbarSection() {
  const { ui } = useFlowContext();
  const { Snackbar, Button, Typography, Stack, Paper } = ui || {};
  const [shown, setShown] = useState<'saved' | 'failed' | null>(null);
  if (!Paper || !Typography || !Stack || !Snackbar || !Button) return null;

  return (
    <Paper rounded>
      <Typography variant='h5' gutterBottom>
        Snackbar
      </Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
        A passing toast in Flow's own toast stack, beside its own toasts and
        styled like them. It renders nothing where you put it. Not a
        notification: it is gone when it closes and recorded nowhere.
      </Typography>

      <Stack direction='row' spacing={1}>
        <Button variant='secondary' onClick={() => setShown('saved')}>
          Show “Saved”
        </Button>
        <Button variant='secondary' onClick={() => setShown('failed')}>
          Show an error that stays
        </Button>
      </Stack>

      <Snackbar
        open={shown === 'saved'}
        onClose={() => setShown(null)}
        message='Saved'
        severity='success'
      />
      <Snackbar
        open={shown === 'failed'}
        onClose={() => setShown(null)}
        message='Could not reach Example CRM'
        severity='error'
        autoHideDuration={null}
        action={{ label: 'Retry', onClick: () => setShown(null) }}
      />

      <SectionCode>
        {`const { Snackbar } = flowContext.ui;

<Snackbar open={saved} onClose={() => setSaved(false)}
  message='Saved' severity='success' />

// Stays until closed, with an action:
<Snackbar open={failed} onClose={() => setFailed(false)}
  message='Could not reach Example CRM' severity='error'
  autoHideDuration={null}
  action={{ label: 'Retry', onClick: retry }} />`}
      </SectionCode>

      <Typography
        variant='caption'
        color='text.secondary'
        sx={{ mt: 2, display: 'block' }}
      >
        💡 Used in: “Saved”, “Copied”, “Could not reach the server”. For
        something the user must find later, use sdk.sendNotification().
      </Typography>
    </Paper>
  );
}
