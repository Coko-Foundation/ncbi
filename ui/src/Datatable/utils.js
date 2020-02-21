import axios from 'axios'

// eslint-disable-next-line import/prefer-default-export
export const getRows = (page, filter = '', status = '') => {
  console.log(page, filter, status)

  return axios.post('https://rickandmortyapi.com/graphql', {
    operationName: null,
    query: `{  characters(page: ${page}, filter: {gender: "${filter}", status : "${status}"}) {    info {      count      pages      next      prev    }    results {      id      name      gender      status    }  }}`,
    startIndex: 1,
    variables: {},
  })
}
