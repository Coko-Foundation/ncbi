import gql from 'graphql-tag'

const GET_ORGANISATIONS = gql`
  query($input: OrganisationInput) {
    getOrganisations(input: $input) {
      metadata {
        total
        skip
        take
      }
      results {
        id
        name
        email
      }
    }
  }
`

export default {
  GET_ORGANISATIONS,
}
