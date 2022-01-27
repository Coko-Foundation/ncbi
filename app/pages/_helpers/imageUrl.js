/* eslint-disable import/prefer-default-export */

import { serverUrl } from '../../../ui/common/utils'

export const createImageUrl = id =>
  `${serverUrl}/getImage?id=${id}&category=cover`
