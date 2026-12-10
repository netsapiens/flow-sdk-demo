/** Showcase section: Accordion (flow-sdk 0.4.2, Flow 46.0+). */
import { useFlowContext } from '@netsapiens/flow-sdk';

import { SectionCode } from '../SectionCode';

export default function AccordionSection() {
  const { ui } = useFlowContext();
  const {
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Typography,
    Stack,
    Paper,
  } = ui || {};
  if (
    !Paper ||
    !Typography ||
    !Stack ||
    !Accordion ||
    !AccordionSummary ||
    !AccordionDetails
  )
    return null;

  return (
    <Paper rounded>
      <Typography variant='h5' gutterBottom>
        Accordion
      </Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
        A section that folds away, drawn as Flow's own help accordion: the same
        frame, chevron and summary weight. The summary and its region are wired
        together for screen readers without you passing ids.
      </Typography>

      <Stack spacing={1}>
        <Accordion defaultExpanded>
          <AccordionSummary icon='mdi:information-outline'>
            What syncs
          </AccordionSummary>
          <AccordionDetails>
            <Typography variant='body2'>
              Contacts and their numbers, both ways, every fifteen minutes.
            </Typography>
          </AccordionDetails>
        </Accordion>
        <Accordion>
          <AccordionSummary icon='mdi:tune'>Advanced</AccordionSummary>
          <AccordionDetails>
            <Typography variant='body2'>
              Fields, a table, anything: the details are yours.
            </Typography>
          </AccordionDetails>
        </Accordion>
      </Stack>

      <SectionCode>
        {`const { Accordion, AccordionSummary, AccordionDetails } = flowContext.ui;

<Accordion defaultExpanded>
  <AccordionSummary icon='mdi:information-outline'>What syncs</AccordionSummary>
  <AccordionDetails>…</AccordionDetails>
</Accordion>`}
      </SectionCode>

      <Typography
        variant='caption'
        color='text.secondary'
        sx={{ mt: 2, display: 'block' }}
      >
        💡 Used in: advanced settings, help beside a form, detail a reader opens
        only when they need it.
      </Typography>
    </Paper>
  );
}
