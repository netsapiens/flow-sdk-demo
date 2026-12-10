/** Showcase section: Select dropdown. */
import type { ChangeEvent } from 'react';
import { useState } from 'react';
import { useFlowContext } from '@netsapiens/flow-sdk';

import { SectionCode } from '../SectionCode';

export default function SelectSection() {
  const { ui } = useFlowContext();
  const { Select, Typography, Stack, Paper } = ui || {};
  const [selectValue, setSelectValue] = useState('option1');
  const [account, setAccount] = useState('');
  if (!Paper || !Typography || !Stack || !Select) return null;

  return (
    <Paper rounded>
      <Typography variant='h5' gutterBottom>
        Select
      </Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
        Dropdown selection. Flow's own forms put the label above the field
        (`labelPlacement='above'`); `required` adds the asterisk, and an
        option's `subLabel` shows under its label in the open list.
      </Typography>

      <Stack spacing={3} sx={{ maxWidth: 360 }}>
        <Select
          label='Choose Option'
          value={selectValue}
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            setSelectValue(e.target.value)
          }
          options={[
            { value: 'option1', label: 'Option 1' },
            { value: 'option2', label: 'Option 2' },
            { value: 'option3', label: 'Option 3' },
          ]}
        />

        <Select
          label='CRM account'
          labelPlacement='above'
          required
          fullWidth
          placeholder='Pick an account'
          value={account}
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            setAccount(e.target.value)
          }
          options={[
            {
              value: 'harborview',
              label: 'Harborview Media',
              subLabel: 'BHVW6M5',
            },
            { value: 'acme', label: 'Acme Corp', subLabel: 'ACM0001' },
          ]}
        />
      </Stack>

      <SectionCode>
        {`const { Select } = flowContext.ui;
const [selectValue, setSelectValue] = useState('option1');

<Select
  label="Choose Option"
  value={selectValue}
  onChange={(e) => setSelectValue(e.target.value as string)}
  options={[
    { value: 'option1', label: 'Option 1' },
    { value: 'option2', label: 'Option 2' },
    { value: 'option3', label: 'Option 3' }
  ]}
/>

// As Flow's own forms draw it: label above, required, a code under each option.
const [account, setAccount] = useState('');

<Select
  label="CRM account"
  labelPlacement="above"
  required
  fullWidth
  placeholder="Pick an account"
  value={account}
  onChange={(e) => setAccount(e.target.value as string)}
  options={[
    { value: 'harborview', label: 'Harborview Media', subLabel: 'BHVW6M5' },
    { value: 'acme', label: 'Acme Corp', subLabel: 'ACM0001' },
  ]}
/>`}
      </SectionCode>

      <Typography
        variant='caption'
        color='text.secondary'
        sx={{ mt: 2, display: 'block' }}
      >
        💡 Used in: Forms, filters, settings (e.g., account status selector,
        timezone picker, device type filter)
      </Typography>
    </Paper>
  );
}
