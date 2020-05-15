import React from 'react'
import { Tabs } from '@pubsweet/ui'
import { th, override } from '@pubsweet/ui-toolkit'
import styled from 'styled-components'
import { AuthorsList, EditorsList } from './'

const MetadataTabs = ({ ...props }) => {
  const sections = [
    {
      content: <AuthorsList />,
      key: 'Authors',
    },
    {
      content: <EditorsList />,
      key: 'Editors',
    },
  ]
  return (
    <>
      <Tabs sections={sections} activeKey="Authors" />
    </>
  )
}

export default MetadataTabs
