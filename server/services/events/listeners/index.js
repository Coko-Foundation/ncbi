const CreateBotComment = require('./createBotComment')
const UpdateXmlFile = require('./updateXmlFile')
const CreatePreview = require('./CreatePreview')
const Publish = require('./Publish')
const CreateTocXml = require('./CreateTocXml')
const ParseUploadedFile = require('./parseUploadedFile')
const CoverLoadToPMC = require('./CoverLoadToPMC')

module.exports = {
  CreateBotComment,
  CreateTocXml,
  CoverLoadToPMC,
  UpdateXmlFile,
  ParseUploadedFile,
  CreatePreview,
  Publish,
}
