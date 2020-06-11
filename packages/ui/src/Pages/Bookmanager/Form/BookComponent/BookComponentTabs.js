/* eslint-disable react/prop-types */
/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable no-unused-expressions */
import React, { useImperativeHandle } from 'react'
import { withFormik, Form } from 'formik'
import moment from 'moment'
import styled from 'styled-components'
import 'react-datepicker/dist/react-datepicker.css'
import { isEmpty } from 'lodash'
import { Tabs } from '@pubsweet/ui'
import { BookComponentMetadata, BookComponentFiles } from '..'

const TabContainer = styled.div`
  width: 100%;
`

const BookComponentTabs = ({ values }) => {
  const sections = [
    {
      content: <TabContainer>Preview</TabContainer>,
      key: 'Preview',
    },
    {
      content: <TabContainer>Assign</TabContainer>,
      key: 'Assign',
    },
    {
      content: (
        <TabContainer>
          <BookComponentFiles values={values} />
        </TabContainer>
      ),
      key: 'Files',
    },
    {
      content: (
        <TabContainer>
          <BookComponentMetadata values={values} />
        </TabContainer>
      ),
      key: 'Metadata',
    },
    {
      content: <TabContainer>Errors</TabContainer>,
      key: 'Errors',
    },
  ]
  return (
    <TabContainer>
      <Tabs activeKey="Preview" sections={sections} values={values} />
    </TabContainer>
  )
}

export default BookComponentTabs
