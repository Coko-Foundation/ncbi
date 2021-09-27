import React from 'react'

import SelectList from '../ui/components/FormElements/SelectList'

export const SelectListSysAdmins = () => {
  const options = [
    { label: 'Option 1', value: 'new' },
    { label: 'Option 2', value: 'replacement' },
    { label: 'Option 3', value: 'replacement3' },
    { label: 'Option 4', value: 'replacement4' },
  ]

  return (
    <div style={{ width: '50%' }}>
      <SelectList
        description="Assign System Admins to the organization. Notifications are send to these users"
        label="NCBI System Admins"
        options={options}
        placeholder="Select org"
        secondaryLabel="Organisations"
      />
    </div>
  )
}

export default { component: SelectListSysAdmins, title: 'Select List' }
