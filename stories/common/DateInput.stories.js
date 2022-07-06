import React from 'react'

import DateInput from '../../ui/components/common/DateInput'

export const Base = args => {
  return <DateInput name="testName" {...args} />
}

Base.args = {
  disabled: false,
  label: 'Published date',
}

export default { component: DateInput, title: 'common/DateInput' }
