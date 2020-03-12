module.exports = {
  collectCoverage: false,
  collectCoverageFrom: [
    '**/*.{js,jsx}',
    '!**/*test.{js,jsx}',
    '!**/test/**',
    '!**/node_modules/**',
    '!**/config/**',
    '!**/coverage/**',
  ],
  coverageDirectory: '<rootDir>/coverage',
  projects: [
    // {
    //   displayName: 'server model',
    //   rootDir: '<rootDir>/../data-model/',
    //   testEnvironment: 'node',
    //   testRegex: 'src/*/.+test.jsx?$',
    // },
    {
      displayName: 'server api',
      rootDir: '<rootDir>/../api/',
      testEnvironment: 'node',
      testRegex: 'src/*/.+test.jsx?$',
    },
  ],
}
