import { DefaultSchema } from 'wax-prosemirror-utilities'
import {
  InlineAnnotationsService,
  AnnotationToolGroupService,
  PlaceholderService,
  ListsService,
  ListToolGroupService,
  BaseService,
  BaseToolGroupService,
  LinkService,
} from 'wax-prosemirror-services'
import { WaxSelectionPlugin } from 'wax-prosemirror-plugins'

const configInline = {
  MenuService: [
    {
      templateArea: 'topBar',
      toolGroups: [
        'Base',
        {
          name: 'Annotations',
          exclude: [
            'Code',
            'Superscript',
            'Subscript',
            'StrikeThrough',
            'Underline',
            'SmallCaps',
          ],
        },
        'Lists',
      ],
    },
  ],

  RulesService: [],
  ShortCutsService: {},
  LinkService: {},
  SchemaService: DefaultSchema,
  PmPlugins: [WaxSelectionPlugin],

  services: [
    new InlineAnnotationsService(),
    new AnnotationToolGroupService(),
    new PlaceholderService(),
    new LinkService(),
    new ListToolGroupService(),
    new BaseService(),
    new ListsService(),
    new BaseToolGroupService(),
  ],
}

export default configInline
