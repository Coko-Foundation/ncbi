import { addDecorator, addParameters } from '@storybook/react'

import { DocsPage, DocsContainer } from '@storybook/addon-docs/blocks'
import { MINIMAL_VIEWPORTS } from '@storybook/addon-viewport'

import { withThemesProvider } from 'storybook-addon-styled-component-theme'
import cokoTheme from '@pubsweet/coko-theme'

cokoTheme.name = 'Coko theme'
const themes = [cokoTheme]

const customViewports = {
  Desktop: {
    name: 'Desktop',
    styles: {
      width: '1920px',
      height: '1080px',
    },
  },
}
addDecorator(withThemesProvider(themes))

addParameters({
  docs: {
    container: DocsContainer,
    page: DocsPage,
  },
  viewport: {
    viewports: {
      ...MINIMAL_VIEWPORTS,
      ...customViewports,
    },
  },
})
