import React from 'react'
import Editor from '../../ui/components/wax/EditorCustom'

export const Inline = () => <Editor editorType="inline" value="Title" />

export const Abstract = () => <Editor editorType="abstract" value="Abstract" />

export const Statement = () => (
  <Editor editorType="statement" value="Copyright Statement" />
)
export const LicenseStatement = () => (
  <Editor editorType="licenseStatement" value="License Statement" />
)

export const Affiliations = () => (
  <Editor editorType="affiliations" value="Affiliations" />
)

export const Notes = () => <Editor editorType="notes" value="notes" />

export const Issues = () => <Editor editorType="issues" value="issues" />

export const Default = () => <Editor value="default" />

export default { component: Editor, title: 'Wax/Editor' }
