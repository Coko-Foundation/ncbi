/* eslint-disable no-param-reassign */
const has = require('lodash/has')
const get = require('lodash/get')
const Domain = require('../../domain')

class UpdateDomain {
  constructor(data, id, Model, transaction) {
    this.data = data
    this.domain = new Domain({ Model, id, transaction })
    this.model = Model
    this.schema = Model.domainSchema()
  }

  async update() {
    const { domain, model } = await this.domain.executeCommand('getDetails')

    const properties = {}

    // eslint-disable-next-line no-restricted-syntax
    for (const key of Object.keys(this.schema.properties)) {
      properties[key] = get(this.data, this.schema.properties[key], false)
    }

    domain.properties = { ...domain.properties, ...properties }

    domain.attributes = domain.attributes
      .map(attr => {
        if (has(this.data, this.schema.attributes[attr.name])) {
          attr.value = get(this.data, this.schema.attributes[attr.name])

          if (
            get(this.data, this.schema.attributes[attr.name]) === true ||
            get(this.data, this.schema.attributes[attr.name]) === false
          ) {
            attr.value =
              get(this.data, this.schema.attributes[attr.name]) === true
                ? 'yes'
                : 'no'
          }
        } else if (
          typeof this.model[this.schema.attributes[attr.name]] === 'function'
        ) {
          attr.value = this.model[this.schema.attributes[attr.name]](this.data)
        } else {
          return null
        }

        const valueId = attr.restrictions.find(v => v.value === attr.value)
        attr.value_id = valueId ? valueId.id : attr.value_id

        return {
          name: attr.name,
          value: attr.value_id,
        }
      })
      .filter(attr => attr != null)

    return { domain, model }
  }
}

module.exports = UpdateDomain
