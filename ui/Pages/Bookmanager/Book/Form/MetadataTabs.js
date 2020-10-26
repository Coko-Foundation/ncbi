/* eslint-disable react/prop-types */
import React from 'react'
import { Tabs } from '@pubsweet/ui'
import AuthorsContainer from './'

const MetadataTabs = ({ errors, values }) => {
  const sections = [
    {
      content: (
        <AuthorsContainer errors={errors} type="author" values={values} />
      ),
      key: 'Authors',
    },
    {
      content: (
        <AuthorsContainer errors={errors} type="editor" values={values} />
      ),
      key: 'Editors',
    },
  ]
  return <Tabs activeKey="Authors" sections={sections} />
}

export default MetadataTabs
