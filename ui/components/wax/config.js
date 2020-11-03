import {
  InlineAnnotationsService,
  AnnotationToolGroupService,
  PlaceholderService,
  // ListsService,
  // ListToolGroupService,
  BaseService,
  BaseToolGroupService,
  LinkService,
} from 'wax-prosemirror-services'

import { WaxSelectionPlugin } from 'wax-prosemirror-plugins'

const config = {
  MenuService: [
    {
      templateArea: 'topBar',
      toolGroups: [
        'Base',
        {
          name: 'Annotations',
          exclude: ['Code', 'Link', 'StrikeThrough', 'Underline', 'SmallCaps'],
        },
      ],
    },
  ],

  // SchemaService: {
  //   nodes: {
  //     doc: {
  //       content: 'inline*',
  //     },
  //     text: {
  //       group: 'inline',
  //     },
  //     paragraph: null,
  //     hard_break: null,
  //     title: {
  //       group: 'inline',
  //       content: 'inline*',
  //       inline: true,
  //       parseDOM: [
  //         {
  //           tag: 'title',
  //         },
  //       ],
  //       toDOM(node) {
  //         return ['title', node.attrs, 0]
  //       },
  //     },
  //   },
  //   marks: {},
  // },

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

export default config
