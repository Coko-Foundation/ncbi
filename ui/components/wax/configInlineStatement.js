import {
  InlineAnnotationsService,
  AnnotationToolGroupService,
  PlaceholderService,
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
            'StrikeThrough',
            'Underline',
            'SmallCaps',
            'Subscript',
            'Superscript',
          ],
        },
      ],
    },
  ],

  SchemaService: {
    nodes: {
      doc: {
        content: 'inline*',
      },
      text: {
        group: 'inline',
      },
      title: {
        group: 'inline',
        content: 'inline*',
        inline: true,
        parseDOM: [
          {
            tag: 'title',
          },
        ],
        toDOM(node) {
          return ['title', node.attrs, 0]
        },
      },
    },
    marks: {},
  },

  RulesService: [],
  ShortCutsService: {},

  PmPlugins: [WaxSelectionPlugin],

  services: [
    new InlineAnnotationsService(),
    new AnnotationToolGroupService(),
    new PlaceholderService(),
    new LinkService(),
    new BaseService(),
    new BaseToolGroupService(),
  ],
}

export default configInline
