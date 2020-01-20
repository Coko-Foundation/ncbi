import { configure, addDecorator } from '@storybook/react'
import { withThemesProvider } from 'storybook-addon-styled-component-theme'
// import theme from '@pubsweet/coko-theme'

// theme.name = 'Coko theme'
// const themes = [theme]
// addDecorator(withThemesProvider(themes))

configure(require.context('../ui/stories', true, /\.stories\.js$/), module)
