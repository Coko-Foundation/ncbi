/* eslint-disable react/prop-types */
import React from 'react'
import { Tabs } from '../../../../components'

import { InformationMetaTab, ContributersMetaTab } from '../Form'

const BookMetadataTabs = ({ book, formikFormRef, setBookData }) => {
  const sections = [
    {
      label: 'Title and Publisher information',
      key: '#title',
      content: (
        <InformationMetaTab
          fileAbstract={book.fileAbstract}
          fileCover={book.fileCover}
          formikFormRef={formikFormRef}
          setBookData={setBookData}
          values={book}
        />
      ),
    },

    {
      label: 'Contributors',
      key: '#contributors',
      content: (
        <ContributersMetaTab
          formikFormRef={formikFormRef}
          setBookData={setBookData}
          values={book}
        />
      ),
    },
    {
      label: 'Permissions',
      key: '#permissions',
      content: <div>Permissions Todo</div>,
    },

    {
      label: 'Other',
      key: '#other',
      content: <div />,
    },
  ]

  return <Tabs activeKey="#title" tabItems={sections} />
}

export default BookMetadataTabs
