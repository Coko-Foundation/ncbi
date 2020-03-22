import gql from 'graphql-tag'

export default gql`
  mutation($input: NcbiUserInput) {
    createNcbiUser(input: $input) {
      id
      type
      username
      email
    }
  }
`
