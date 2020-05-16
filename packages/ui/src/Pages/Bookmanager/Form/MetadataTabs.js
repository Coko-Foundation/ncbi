import React from 'react'
import { Tabs } from '@pubsweet/ui'
import { th, override } from '@pubsweet/ui-toolkit'
import styled from 'styled-components'
import { AuthorsList, EditorsList } from './'

const MetadataTabs = ({ values, errors }) => {
  const sections = [
    {
      content: <AuthorsList values={values} />,
      key: 'Authors',
    },
    {
      content: <EditorsList values={values} />,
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
