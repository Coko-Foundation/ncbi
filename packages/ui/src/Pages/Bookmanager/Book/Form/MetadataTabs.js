/* eslint-disable react/prop-types */
import React from 'react'
import { Tabs } from '@pubsweet/ui'
import { DndProvider } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import AuthorsContainer from './'

const MetadataTabs = ({ errors, values }) => {
  const sections = [
    {
      content: (
        <AuthorsContainer errors={errors} values={values} type="author" />
      ),
      key: 'Authors',
    },
    {
      content: (
        <AuthorsContainer errors={errors} values={values} type="editor" />
      ),
      key: 'Editors',
    },
  ]
  return (
    <DndProvider>
      <Tabs activeKey="Authors" sections={sections} />
    </DndProvider>
  )
}

export default MetadataTabs
