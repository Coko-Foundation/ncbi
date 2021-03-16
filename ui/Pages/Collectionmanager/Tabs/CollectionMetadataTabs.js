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
  const { metadata, settings } = collection

  const sections = [
    {
      label: 'Title and Publisher information',
      key: '#title',
      content: (
        <InformationCollectionMeta
          dateformat={settings?.formatPublicationDate || 'YYYY-YYYY'}
          formikFormRef={modalFormRef}
          values={collection}
        />
      ),
    },

    {
      label: 'Contributors',
      key: '#contributors',
      content: (
        <ContributersMetaTab formikFormRef={modalFormRef} values={metadata} />
      ),
    },
    {
      label: 'Permissions',
      key: '#permissions',
      content: <Permissions formikFormRef={modalFormRef} values={metadata} />,
    },

    {
      label: 'Notes',
      key: '#notes',
      content: <Notes formikFormRef={modalFormRef} values={metadata} />,
    },
  ]

  return <Tabs activeKey="#title" tabItems={sections} />
}

export default CollectionMetadataTabs
