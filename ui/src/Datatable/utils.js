import axios from 'axios'

function getName() {
  const name = Math.random()
    .toString(36)
    .substring(2)
  return name[0].toUpperCase() + name.substring(1)
}

// eslint-disable-next-line import/prefer-default-export
export const getRows = num =>
  [...Array(num).keys()].map(a => ({
    count: Math.floor(Math.random() * 100),
    id: a,
    name: `${getName()} ${getName()}`,
  }))

export const getRowsNew = async ({ num }) => {
  axios
    .post('https://rickandmortyapi.com/graphql', {
      startIndex: 1,
      operationName: null,
      variables: {},
      query: `{\n  characters(page: ${1}) {\n    info {\n      count\n      pages\n      next\n      prev\n    }\n    results {\n      id\n      name\n      gender\n      status\n    }\n  }\n}\n`,
    })
    .then(response => response.data.data.characters.results)
    .catch(response => console.log(response))

  // console.log(results.data.data.characters.results)
  // return results.data.data.characters.results
}
