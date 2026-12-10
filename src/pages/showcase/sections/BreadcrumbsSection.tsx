/** Showcase section: Breadcrumbs (flow-sdk 0.4.2, Flow 46.0+). */
import { useFlowContext } from '@netsapiens/flow-sdk';

import { SectionCode } from '../SectionCode';

export default function BreadcrumbsSection() {
  const { ui } = useFlowContext();
  const { Breadcrumbs, Typography, Paper } = ui || {};
  if (!Paper || !Typography || !Breadcrumbs) return null;

  return (
    <Paper rounded>
      <Typography variant='h5' gutterBottom>
        Breadcrumbs
      </Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
        Flow's own trail above a page's title: each earlier crumb links, the
        last is the page you are on. On a page you build with PageTemplate the
        host draws one for you; reach for this on a page you lay out yourself.
      </Typography>

      <Breadcrumbs
        items={[
          { label: 'Apps', url: '/apps' },
          { label: 'Flow SDK Demo', url: '/apps/flow-sdk-demo' },
          { label: 'Component Showcase' },
        ]}
      />

      <SectionCode>
        {`const { Breadcrumbs } = flowContext.ui;

<Breadcrumbs
  items={[
    { label: 'Apps', url: '/apps' },
    { label: 'Flow SDK Demo', url: '/apps/flow-sdk-demo' },
    { label: 'Component Showcase' },   // the page you are on: no url
  ]}
/>`}
      </SectionCode>

      <Typography
        variant='caption'
        color='text.secondary'
        sx={{ mt: 2, display: 'block' }}
      >
        💡 Used in: a detail page under a list, a settings page under its app.
      </Typography>
    </Paper>
  );
}
