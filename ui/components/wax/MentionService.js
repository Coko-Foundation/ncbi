/* eslint-disable no-console */
/* eslint-disable class-methods-use-this */
import { Service } from 'wax-prosemirror-services'

class MentionService extends Service {
  name = 'MentionService'

  boot() {
    console.log('in boot')
  }

  register() {
    console.log('in register')
  }
}
export default MentionService
