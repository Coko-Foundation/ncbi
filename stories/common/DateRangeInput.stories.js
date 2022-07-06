import React from 'react'

import DateInput from '../../ui/components/common/DateInput'

export const Base = args => {
  return <DateInput name="testName" {...args} />
}

Base.args = {
  disabled: false,
  isDateRange: true,
  label: 'Date of publication',
  required: true,
  validationStatus: false,
}

export default {
  component: DateInput,
  title: 'common/DateRangeInput',
}
