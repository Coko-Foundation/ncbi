import { useLazyQuery } from '@apollo/client'

export default query => {
  const [getData, { data, variables }] = useLazyQuery(query, {
    fetchPolicy: 'no-cache',
    notifyOnNetworkStatusChange: true,
  })

  return [getData, { data, variables }]
}
