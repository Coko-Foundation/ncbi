import gql from 'graphql-tag'

const REGISTER_REQUEST_USER = gql`
  mutation($input: NcbiUserInput) {
    createNcbiUser(input: $input) {
      id
      type
      username
      email
    }
  }
`

export default {
  REGISTER_REQUEST_USER,
}
