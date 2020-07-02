const OrganisationService = require('./organisation/organisationService')
const OrganisationCreateService = require('./organisation/organisationCreateService')
const TeamMemberFactory = require('./team/teamMemberFactory')
const TeamService = require('./team/teamService')
const TeamMemberService = require('./team/teamMemberService')
const BookCreateService = require('./book/bookCreateService')
const BookService = require('./book/bookService')
const SearchService = require('./search/searchService')
const StreamService = require('./stream/streamService')
const NcbiConnectionFactory = require('./ncbiConnectionManager/ncbiConnectionFactory')
const BookComponentService = require('./bookComponent/bookComponentService')
const FileService = require('./file/fileService')
const BookPart = require('./xmlBaseModel/bookPart')
const XmlFactory = require('./xmlBaseModel/xmlFactory')

module.exports = {
  BookComponentService,
  BookCreateService,
  BookPart,
  BookService,
  FileService,
  NcbiConnectionFactory,
  OrganisationCreateService,
  OrganisationService,
  SearchService,
  StreamService,
  TeamMemberFactory,
  TeamMemberService,
  TeamService,
  XmlFactory,
}
