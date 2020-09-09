module.exports = {
  addons: [
    '@storybook/addon-knobs/register',
    '@storybook/addon-actions',
    'storybook-addon-styled-component-theme/dist/register',
    '@storybook/addon-docs/register',
    '@storybook/addon-viewport/register',
  ],
  stories: ['../src/stories/*.stories.js'],
}
