/** Showcase section: Skeleton (flow-sdk 0.4.2, Flow 46.0+). */
import { useFlowContext } from '@netsapiens/flow-sdk';

import { SectionCode } from '../SectionCode';

export default function SkeletonSection() {
  const { ui } = useFlowContext();
  const { Skeleton, Typography, Stack, Paper } = ui || {};
  if (!Paper || !Typography || !Stack || !Skeleton) return null;

  return (
    <Paper rounded>
      <Typography variant='h5' gutterBottom>
        Skeleton
      </Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
        A placeholder in the shape of what is loading. `lines` draws a
        paragraph, the last line shorter. Hidden from screen readers: mark the
        region that is loading with aria-busy instead.
      </Typography>

      <Stack direction='row' spacing={2} alignItems='flex-start'>
        <Skeleton variant='circular' width={40} height={40} />
        <Stack spacing={1} sx={{ flex: 1 }} aria-busy>
          <Skeleton lines={3} />
        </Stack>
      </Stack>

      <SectionCode>
        {`const { Skeleton } = flowContext.ui;

<div aria-busy={loading}>
  {loading ? <Skeleton lines={3} /> : <Summary />}
</div>
<Skeleton variant='circular' width={40} height={40} />`}
      </SectionCode>

      <Typography
        variant='caption'
        color='text.secondary'
        sx={{ mt: 2, display: 'block' }}
      >
        💡 Used in: a card or a list while its first answer is on the way.
      </Typography>
    </Paper>
  );
}
