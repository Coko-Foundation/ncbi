/* eslint-disable react/prop-types */
import React from 'react'
import { Tabs } from '../../../../components'
import AuthorsContainer from '.'

const MetadataTabs = ({ errors, values }) => {
  const tabItems = [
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

  return <Tabs activeKey="Authors" tabItems={tabItems} />
}

export default MetadataTabs
