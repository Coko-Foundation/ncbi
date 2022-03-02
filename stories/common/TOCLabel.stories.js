import React from 'react'

import TOCLabel from '../../ui/components/common/TOCLabel'

// expected one of those props: excluded, dublicate or missing

export const ExcludedChapter = () => <TOCLabel excluded />

export const DublicateChapter = () => <TOCLabel dublicate />

export const MissingTOC = () => <TOCLabel missing />

export default {
  component: TOCLabel,
  title: 'Common/Toc Label ',
}
