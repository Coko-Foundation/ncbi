/* eslint-disable react/prop-types */
import React from 'react'
import { Tabs } from '../../../components'

import {
  InformationCollectionMeta,
  ContributersMetaTab,
  Permissions,
  Notes,
} from '../Form'

const CollectionMetadataTabs = ({
  collection,
  setcollectionData,
  modalFormRef,
}) => {
  const { settings } = collection

  const sections = [
    {
      label: 'Title and Publisher information',
      key: '#title',
      content: (
        <InformationCollectionMeta
          dateformat={settings?.formatPublicationDate || 'YYYY-YYYY'}
          formikFormRef={modalFormRef}
          setcollectionData={setcollectionData}
          values={collection}
        />
      ),
    },

    {
      label: 'Contributors',
      key: '#contributors',
      content: (
        <ContributersMetaTab
          formikFormRef={modalFormRef}
          setcollectionData={setcollectionData}
          values={collection}
        />
      ),
    },
    {
      label: 'Permissions',
      key: '#permissions',
      content: (
        <Permissions
          formikFormRef={modalFormRef}
          setcollectionData={setcollectionData}
          values={collection}
        />
      ),
    },

    {
      label: 'Notes',
      key: '#notes',
      content: (
        <Notes
          formikFormRef={modalFormRef}
          setcollectionData={setcollectionData}
          values={collection}
        />
      ),
    },
  ]

  return <Tabs activeKey="#title" tabItems={sections} />
}

export default CollectionMetadataTabs
