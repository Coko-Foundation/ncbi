export const createReturnUrl = ({ pathname, search = '' }) => pathname + search

export const loginUrl = (location, path) =>
  `/${path}?next=${createReturnUrl(location)}`
