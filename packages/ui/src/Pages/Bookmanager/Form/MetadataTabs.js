/* eslint-disable react/prop-types */
import React from 'react'
import { Tabs } from '@pubsweet/ui'
import { AuthorsList } from './'

const MetadataTabs = ({ errors, values }) => {
  const sections = [
    {
      content: (
        <AuthorsList errors={errors} values={values} type="author" key={1} />
      ),
      key: 'Authors',
    },
    {
      content: (
        <AuthorsList errors={errors} values={values} type="editor" key={2} />
      ),
      key: 'Editors',
    },
  ]
  return <Tabs activeKey="Authors" sections={sections} />
}

export default MetadataTabs
