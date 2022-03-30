/* eslint-disable global-require */
/* eslint-disable no-unused-expressions */
/* eslint-disable no-console */
// ***********************************************************
// This example plugins/index.js can be used to load plugins
//
// You can change the location of this file or turn off loading
// the plugins file with the 'pluginsFile' configuration option.
//
// You can read more here:
// https://on.cypress.io/plugins-guide
// ***********************************************************

// This function is called when a project is opened or re-opened (e.g. due to
// the project's config changing)

const request = require('@cypress/request')

module.exports = (on, config) => {
  // `on` is used to hook into various events Cypress emits
  // `config` is the resolved Cypress config
  on('task', {
    NCBI_Kafka_Mock: ({ topic, message }) => {
      // eslint-disable-next-line global-require
      const KafkaRest = require('kafka-rest')

      const kafka = new KafkaRest({
        url: 'https://test.ncbi.nlm.nih.gov/books/kafka',
      })

      kafka
        .topic(topic)
        // eslint-disable-next-line func-names
        .produce({ partition: 0, value: message }, function (err, res) {
          console.log(err)
          console.log(res)
        })

      return true
    },

    async NCBI_Mock_PublishComponent({ bookTitle, title }) {
      const { Book, BookComponent } = require('@pubsweet/models')

      const book = await Book.query().findOne({
        title: bookTitle,
      })

      const bookComponentObj = await BookComponent.query().findOne({
        bookId: book.id,
        title,
        status: 'preview',
      })

      if (!bookComponentObj) {
        return null
      }

      const gql =
        'mutation publishBookComponents($bookComponent: [ID!]) {  publishBookComponents(bookComponent: $bookComponent) {    id    bookId    bookComponentVersionId    componentType    title    updated    created    publishedDate    abstract    divisionId    versionName    alias    status    teams {      id      role      members {        id        user {          username          givenName          surname          id          __typename        }        status        __typename      }      object {        objectId        objectType        __typename      }      name      __typename    }    metadata {      author {        affiliation        degrees        email        givenName        role        suffix        surname        __typename      }      book_component_id      language      alt_title      sub_title      date_created      date_updated      section_titles      filename      url      hideInTOC      __typename    }    channels {      id      topic      __typename    }    reviewsFiles {      id      name      created      owner {        id        username        givenName        surname        __typename      }      __typename    }    reviewsResponse {      id      messageId      bookComponentVersionId      userId      decision      __typename    }    owner {      id      username      givenName      surname      __typename    }    errors {      id      noticeTypeName      severity      assignee      message      bcmsId      __typename    }    __typename  }}'

      const bookComponent = bookComponentObj.id

      request({
        method: 'POST',
        url: 'http://localhost:3000/graphql',
        body: {
          operationName: 'publishBookComponents',
          query: gql,
          variables: {
            bookComponent,
          },
        },
        json: true,
        headers: {
          authorization:
            'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VybmFtZSI6ImFkbWluIiwiaWQiOiJkY2QyZWJmYi00ODFlLTQ5YTgtOTg5NS03N2I3MTA3ZGI5NzIiLCJpYXQiOjE2NDg0NTQ1NzgsImV4cCI6MTY3OTU1ODU3OH0.MhFhh8T7TQ4ZoAnD_VPlAbBf8ZMyqShiFQ6MZ6G8n3U',
        },
      })

      console.log(bookComponent)

      return null
    },

    async NCBI_Kafka_JobId({ bookTitle, title, status, packageType }) {
      const {
        Book,
        BookComponent,
        NcbiNotificationMessage,
      } = require('@pubsweet/models')

      const book = await Book.query().findOne({
        title: bookTitle,
      })

      const bookComponent = await BookComponent.query().findOne({
        bookId: book.id,
        title,
        status,
      })

      if (bookComponent) {
        const msg = await NcbiNotificationMessage.query().findOne({
          bcmsId: bookComponent.alias,
          packageType,
          proccessed: false,
        })

        if (msg) {
          console.log(`Got job Id ${msg.jobId}`)

          return new Promise((resolve, reject) => {
            resolve(msg.jobId)
          })
        }

        return null
      }

      return null
    },
  })
}
