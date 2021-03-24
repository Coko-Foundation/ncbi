/* eslint-disable no-restricted-globals */
/* eslint-disable prefer-destructuring */
/* eslint-disable sort-keys */
/* eslint-disable react/prop-types */
import React from 'react'
import styled from 'styled-components'
import 'react-datepicker/dist/react-datepicker.css'
import { Tabs as OriginalTabs } from '../../../components'

import IssuesTracker from './Tabs/IssueTracker/IssueTracker'
import Files from './Tabs/FilesTab'
import Preview from './Tabs/Preview'
import Errors from './Tabs/Errors'

const Tabs = styled(OriginalTabs)`
  display: flex;
  flex-direction: column;
  height: 100%;

  > div:last-child {
    flex-grow: 1;
  }
`

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;

  > div:last-child {
    flex-grow: 1;
  }
`

const TabContainer = styled.div`
  height: 100%;
  width: 100%;
`

const BookProcessingTabs = ({ book }) => {
  const sectionsPdf = [
    {
      label: 'Preview',
      key: '#preview',
      content: (
        <TabContainer>
          <Preview values={book} />
        </TabContainer>
      ),
    },

    {
      label: 'Files',
      key: '#files',
      content: (
        <TabContainer>
          {' '}
          <Files values={book} />{' '}
        </TabContainer>
      ),
    },

    {
      label: 'Errors',
      key: '#errors',
      content: (
        <TabContainer>
          <Errors values={book} />
        </TabContainer>
      ),
    },
    {
      label: 'Vendor Issues',
      key: '#vendorissues',
      content: (
        <TabContainer>
          <IssuesTracker book={book} values={book} />
        </TabContainer>
      ),
    },
  ]

  const sectionsXml = [
    {
      label: 'Preview',
      key: '#preview',
      content: (
        <TabContainer>
          <Preview book={book} values={book} />
        </TabContainer>
      ),
    },

    {
      label: 'Files',
      key: '#files',
      content: (
        <TabContainer>
          <Files values={book} />
        </TabContainer>
      ),
    },

    {
      label: 'Errors',
      key: '#errors',
      content: (
        <TabContainer>
          <Errors values={book} />
        </TabContainer>
      ),
    },
  ]

  const sections = book?.workflow === 'pdf' ? sectionsPdf : sectionsXml
  return (
    <Wrapper>
      <Tabs
        activeKey={location.hash === '' ? '#preview' : location.hash}
        book={book}
        tabItems={sections}
      />
    </Wrapper>
  )
}

export default BookProcessingTabs
