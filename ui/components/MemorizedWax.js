/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable react/prop-types */
import React, { useMemo } from 'react'
import { EditorCustom } from './wax'

const MemorizedWax = ({ name, value, setFieldValue, editorType = 'notes' }) => {
  const MemorizedWaxContent = useMemo(
    () => (
      <>
        <EditorCustom
          editorType={editorType}
          onChange={data => {
            setFieldValue(name, data)
          }}
          value={value}
        />
      </>
    ),
    [],
  )

  return <>{MemorizedWaxContent}</>
}

export default MemorizedWax
