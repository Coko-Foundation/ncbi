import { addDecorator, addParameters, configure } from '@storybook/react'
import { DocsPage, DocsContainer } from '@storybook/addon-docs/blocks'
import { withA11y } from '@storybook/addon-a11y'
import { withKnobs } from '@storybook/addon-knobs'
import { withSmartKnobs } from 'storybook-addon-smart-knobs'
import { withThemesProvider } from 'storybook-addon-styled-component-theme'
import cokoTheme from '@pubsweet/coko-theme'

cokoTheme.name = 'Coko theme'
const themes = [cokoTheme]

addDecorator(withA11y)
addDecorator(withSmartKnobs())
addDecorator(withKnobs)
addDecorator(withThemesProvider(themes))

addParameters({
  docs: {
    container: DocsContainer,
    page: DocsPage,
  },
})

configure(require.context('../ui/stories', true, /\.stories\.js$/), module)
