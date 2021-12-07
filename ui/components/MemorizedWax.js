import React, { useMemo } from 'react'
import { EditorCustom } from './wax'

const MemorizedWax = ({
  name,
  value,
  setFieldValue,
  editorType = 'notes',
  error,
}) => {
  const MemorizedWaxContent = useMemo(
    () => (
      <EditorCustom
        editorType={editorType}
        onChange={data => {
          setFieldValue(name, data)
        }}
        value={value}
      />
    ),
    [],
  )

  return MemorizedWaxContent
}

export default MemorizedWax
