import gql from 'graphql-tag'

export const REGISTER_REQUEST_USER = gql`
  mutation($input: RegistrationRequestInput) {
    registrationRequest(input: $input) {
      id
    }
  }
`

// export const REGISTER_REQUEST_USER = gql`
//   mutation($input: NcbiUserInput) {
//     createNcbiUser(input: $input) {
//       id
//       type
//       username
//       email
//     }
//   }
// `
