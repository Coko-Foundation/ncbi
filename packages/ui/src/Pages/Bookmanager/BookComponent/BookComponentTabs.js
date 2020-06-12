/* eslint-disable sort-keys */
/* eslint-disable react/prop-types */
import React from 'react'
import styled from 'styled-components'
import 'react-datepicker/dist/react-datepicker.css'
import { Tabs } from '@pubsweet/ui'
import { BookComponentMetadata, Files } from './index'

const TabContainer = styled.div`
  width: 100%;
`

const BookComponentTabs = ({ values }) => {
  const sections = [
    {
      key: 'Preview',
      content: (
        <TabContainer>
          <iframe
            height="700"
            src="https://www.ncbi.nlm.nih.gov/gtr/tests/530224/indication/"
            title="prev"
            width="100%"
          />
          ,
        </TabContainer>
      ),
    },
    {
      key: 'Assign',
      content: <TabContainer>Assign</TabContainer>,
    },
    {
      key: 'Files',
      content: (
        <TabContainer>
          <Files values={values} />
        </TabContainer>
      ),
    },
    {
      key: 'Metadata',
      content: (
        <TabContainer>
          <BookComponentMetadata values={values} />
        </TabContainer>
      ),
    },
    {
      key: 'Errors',
      content: <TabContainer>Errors</TabContainer>,
    },
  ]

  return (
    <TabContainer>
      <Tabs activeKey="Preview" sections={sections} values={values} />
    </TabContainer>
  )
}

export default BookComponentTabs
