const axios = require('axios')

const apiRoot = `${process.env.NCBI_DOMAIN_URL}`

/**
 * Create an Axios Client with baseURL as default
 */
const client = axios.create({
  baseURL: apiRoot,
})

const request = async options => {
  const onSuccess = response => {
    // console.log('Request successfull:', response)
    return response
  }

  const onError = error => {
    // console.log('Request failed:', error.config)

    if (error.response) {
      // console.log('Status:', error.response.status)
      // console.log('Data:', error.response.data)
      // console.log('Headers:', error.response.headers)
    } else {
      // log message if it wasn't based on the response
      // console.log('Error Message:', error.message)
    }

    return error.response || error.message
  }

  const response = await client(options).then(onSuccess).catch(onError)

  return response
}

module.exports = request
