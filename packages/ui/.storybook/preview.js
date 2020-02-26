import { addDecorator, addParameters } from '@storybook/react'

import { DocsPage, DocsContainer } from '@storybook/addon-docs/blocks'

import { withThemesProvider } from 'storybook-addon-styled-component-theme'
import cokoTheme from '@pubsweet/coko-theme'

cokoTheme.name = 'Coko theme'
const themes = [cokoTheme]

addDecorator(withThemesProvider(themes))

addParameters({
  docs: {
    container: DocsContainer,
    page: DocsPage,
  },
})
