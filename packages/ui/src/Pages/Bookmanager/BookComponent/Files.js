/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */
import React from 'react'
import { Accordion } from '@pubsweet/ui'
import 'react-datepicker/dist/react-datepicker.css'
import { th, lighten } from '@pubsweet/ui-toolkit'
import styled from 'styled-components'

const Line = styled.div`
  height: 1px;
  border: 1px solid ${lighten('colorPrimary', 0.8)};
  margin: ${th('gridUnit')} 0 ${th('gridUnit')};
`

const Wraper = styled.div`
  display: flex;
  flex-direction: column;
  padding: ${th('gridUnit')};
  margin-left: ${th('gridUnit')};
`

const Files = ({ setFieldValue, values }) => {
  // todo here to het files and isert table of these files
  // eslint-disable-next-line no-console
  console.log(values)
  return (
    <Wraper>
      <Accordion label="Book Component" startExpanded>
        files here
      </Accordion>
      <Line />
      <Accordion label="Supplementary" />
      <Line />
      <Accordion label="Images" />
    </Wraper>
  )
}
export default Files
