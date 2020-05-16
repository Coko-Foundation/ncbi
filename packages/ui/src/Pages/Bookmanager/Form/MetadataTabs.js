/* eslint-disable react/prop-types */
import React from 'react'
import { Tabs } from '@pubsweet/ui'
import { AuthorsList, EditorsList } from './'

const MetadataTabs = ({ errors, values }) => {
  const sections = [
    {
      content: <AuthorsList errors={errors} values={values} />,
      key: 'Authors',
    },
    {
      content: <EditorsList errors={errors} values={values} />,
      key: 'Editors',
    },
  ]
  return <Tabs activeKey="Authors" sections={sections} />
}

export default MetadataTabs
