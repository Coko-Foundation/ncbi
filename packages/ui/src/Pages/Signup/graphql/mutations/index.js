import gql from 'graphql-tag'

const REGISTER_REQUEST_USER = gql`
  mutation($input: NcbiUserCreateInput) {
    createNcbiUser(input: $input) {
      id
      username
      email
      givenName
      surname
    }
  }
`

export default {
  REGISTER_REQUEST_USER,
}
