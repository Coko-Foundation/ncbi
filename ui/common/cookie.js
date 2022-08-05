export function getCookieValue(cookieName) {
  const cookie = document.cookie
    .split(';')
    .map(valuePair => valuePair.split('=').map(c => c.trim()))
    .find(([name, _]) => name === cookieName)

  return cookie === undefined ? undefined : cookie[1]
}

export function getNcbiCookie() {
  return getCookieValue('WebCubbyUser')
}

export function isLoggedinToMyNcbi() {
  const cookie = getNcbiCookie()

  if (cookie === undefined) {
    return false
  }

  const isLoggedin =
    decodeURIComponent(cookie)
      .split(';')
      .find(val => val.startsWith('logged-in'))
      .split('=')[1] === 'true'

  return isLoggedin
}
