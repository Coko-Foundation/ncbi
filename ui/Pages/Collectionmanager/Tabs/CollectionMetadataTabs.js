/* eslint-disable react/prop-types */
import React from 'react'
import { Tabs } from '../../../components'

import {
  InformationCollectionMeta,
  ContributersMetaTab,
  Permissions,
  Notes,
} from '../Form'

const CollectionMetadataTabs = ({ collection, modalFormRef }) => {
  const sections = [
    {
      label: 'Title and Publisher information',
      key: '#title',
      content: (
        <InformationCollectionMeta
          dateformat={
            collection?.settings?.formatPublicationDate || 'YYYY-YYYY'
          }
          file={collection.file}
          formikFormRef={modalFormRef}
          values={collection}
        />
      ),
    },

    {
      label: 'Contributors',
      key: '#contributors',
      content: (
        <ContributersMetaTab formikFormRef={modalFormRef} values={collection} />
      ),
    },
    {
      label: 'Permissions',
      key: '#permissions',
      content: <Permissions formikFormRef={modalFormRef} values={collection} />,
    },

    {
      label: 'Notes',
      key: '#notes',
      content: <Notes formikFormRef={modalFormRef} values={collection} />,
    },
  ]

  return <Tabs activeKey="#title" tabItems={sections} />
}

export default CollectionMetadataTabs
