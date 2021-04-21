/* eslint-disable react/prop-types */
import React from 'react'
import { Tabs } from '../../../../components'

import { InformationMetaTab, ContributersMetaTab } from '../Form'
import { Permissions } from '../../../Collectionmanager/Form'

const BookMetadataTabs = ({ book, formikFormRef, setBookData }) => {
  const sections = [
    {
      label: 'Title and Publisher information',
      key: '#title',
      content: (
        <InformationMetaTab
          dateformat={book?.settings?.formatPublicationDate || 'YYYY-YYYY'}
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
      content: (
        <Permissions
          formikFormRef={formikFormRef}
          setData={setBookData}
          values={book}
        />
      ),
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
