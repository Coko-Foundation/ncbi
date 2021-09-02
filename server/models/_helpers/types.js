const boolean = {
  type: 'boolean',
}

const booleanNullable = {
  type: ['boolean', null],
}

const id = {
  type: 'string',
  format: 'uuid',
}

const idNullable = {
  type: ['string', null],
  format: 'uuid',
}

const integerNullable = {
  type: ['integer', null],
}

const number = {
  type: 'number',
}

const string = {
  type: 'string',
}

const stringNullable = {
  type: ['string', null],
}

module.exports = {
  boolean,
  booleanNullable,
  id,
  idNullable,
  integerNullable,
  number,
  string,
  stringNullable,
}
