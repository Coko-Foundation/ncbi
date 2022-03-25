/* eslint-disable import/prefer-default-export */

import { serverUrl } from '../../../ui/common/utils'

export const createImageUrl = (id, category) =>
  `${serverUrl}/getImage?id=${id}&category=${category}`
