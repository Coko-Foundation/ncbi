import axios from 'axios'

// eslint-disable-next-line import/prefer-default-export
export const getRows = page =>
  axios.post('https://rickandmortyapi.com/graphql', {
    operationName: null,
    query: `{\n  characters(page: ${page}) {\n    info {\n      count\n      pages\n      next\n      prev\n    }\n    results {\n      id\n      name\n      gender\n      status\n    }\n  }\n}\n`,
    startIndex: 1,
    variables: {},
  })
// .then(response => response.data.data.characters.results)
// .catch(response => console.log(response))

// console.log(results.data.data.characters.results)
// return results.data.data.characters.results
