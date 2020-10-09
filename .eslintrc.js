module.exports = {
  parser: 'babel-eslint',
  env: {
    es6: true,
    browser: true,
  },
  extends: 'pubsweet',
  rules: {
    'import/no-extraneous-dependencies': [
      'error',
      {
        devDependencies: [
          'packages/ui/.storybook/**',
          'packages/ui/src/stories/**',
        ],
      },
    ],
    'sort-keys': 'off',
  },
}
