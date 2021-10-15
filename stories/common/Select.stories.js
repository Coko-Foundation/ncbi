import React from 'react'
import styled from 'styled-components'
import { lorem } from 'faker'

import Select from '../../ui/components/common/Select'

const Wrapper = styled.div`
  height: 200px;
`

const options = [
  {
    value: 'choiceA',
    label: 'Choice A',
  },
  {
    value: 'choiceB',
    label: 'Choice B',
  },
]

export const Base = args => (
  <Wrapper>
    <Select
      defaultValue={options[0]}
      description={lorem.sentences(3)}
      label={lorem.words(3)}
      options={options}
      required
      {...args}
    />
  </Wrapper>
)

export const ErrorState = () => (
  <Wrapper>
    <Select
      defaultValue={options[0]}
      description={lorem.sentences(3)}
      hasError
      label={lorem.words(3)}
      options={options}
      required
    />
  </Wrapper>
)

export default {
  component: Select,
  title: 'Common/Select',
}
