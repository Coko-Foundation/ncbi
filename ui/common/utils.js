/* eslint-disable import/prefer-default-export */
export const getDisplayName = ({ givenName, surname, username }) => {
  return givenName || surname ? `${givenName || ''} ${surname || ''}` : username
}
