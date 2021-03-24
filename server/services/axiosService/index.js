const request = require('./axios')

const TOKEN = 'Y29rbzpjb2tvYWxsb3dlZA=='

module.exports = {
  domainRequest: (url, method, data = {}, headers = {}) => {
    const response = request({
      url: `/books/domain-service/${url}`,
      method,
      data: { ...data },
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${TOKEN}`,
        ...headers,
      },
    })

    return response
  },
  publisherRequest: (url, method, data = {}, headers = {}) => {
    const response = request({
      url: `/books/domain-service/${url}`,
      method,
      data: { ...data },
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${TOKEN}`,
        ...headers,
      },
    })

    return response
  },
}
