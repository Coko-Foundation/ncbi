import { useLazyQuery } from '@apollo/react-hooks'

export default query => {
  const [getData, { data, variables }] = useLazyQuery(query, {
    fetchPolicy: 'no-cache',
    notifyOnNetworkStatusChange: true,
  })
  return [getData, { data, variables }]
}
