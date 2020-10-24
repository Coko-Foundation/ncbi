import React from 'react'
import { Document } from '../ui/components'

export const Word = () => <Document format="word" />
export const Pdf = () => <Document format="pdf" />
export const Xml = () => <Document format="xml" />
export const Other = () => <Document format="JPG" />

export default { component: Document, title: 'Document' }
