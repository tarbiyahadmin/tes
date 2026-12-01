import {defineArrayMember, defineField, defineType} from 'sanity'

const linkFields = [
  defineField({name: 'label', type: 'string', validation: (r) => r.required()}),
  defineField({
    name: 'to',
    title: 'Destination',
    type: 'string',
    description: 'Internal path, https URL, mailto or tel link.',
    validation: (r) =>
      r.custom((value) =>
        !value || /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(value)
          ? true
          : 'Enter a valid destination.',
      ),
  }),
]
export const schoolLink = defineType({
  name: 'schoolLink',
  title: 'Link',
  type: 'object',
  fields: linkFields,
  preview: {select: {title: 'label', subtitle: 'to'}},
})
export const schoolNav = defineType({
  name: 'schoolNav',
  title: 'Navigation item',
  type: 'object',
  fields: [
    ...linkFields,
    defineField({name: 'children', type: 'array', of: [defineArrayMember({type: 'schoolLink'})]}),
  ],
  preview: {select: {title: 'label'}},
})
const richBlock = defineArrayMember({
  type: 'block',
  styles: [
    {title: 'Paragraph', value: 'normal'},
    {title: 'Heading 2', value: 'h2'},
    {title: 'Heading 3', value: 'h3'},
    {title: 'Heading 4', value: 'h4'},
    {title: 'Heading 5', value: 'h5'},
    {title: 'Heading 6', value: 'h6'},
    {title: 'Quote', value: 'blockquote'},
  ],
  marks: {
    decorators: [
      {title: 'Bold', value: 'strong'},
      {title: 'Italic', value: 'em'},
      {title: 'Code', value: 'code'},
      {title: 'Strikethrough', value: 'strike-through'},
    ],
    annotations: [
      {
        name: 'link',
        type: 'object',
        fields: [
          {
            name: 'href',
            type: 'string',
            validation: (r) =>
              r
                .required()
                .custom((value) =>
                  /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(String(value) || '')
                    ? true
                    : 'Enter a valid link.',
                ),
          },
          {name: 'title', type: 'string'},
        ],
      },
    ],
  },
})
export const cell = defineType({
  name: 'cell',
  title: 'Table cell',
  type: 'object',
  fields: [defineField({name: 'value', type: 'array', of: [richBlock]})],
})
export const row = defineType({
  name: 'row',
  title: 'Table row',
  type: 'object',
  fields: [defineField({name: 'cells', type: 'array', of: [defineArrayMember({type: 'cell'})]})],
})
export const table = defineType({
  name: 'table',
  title: 'Table',
  type: 'object',
  fields: [
    defineField({
      name: 'headerRows',
      type: 'number',
      initialValue: 1,
      validation: (r) => r.min(0).integer(),
    }),
    defineField({name: 'rows', type: 'array', of: [defineArrayMember({type: 'row'})]}),
  ],
})
export const horizontalRule = defineType({
  name: 'horizontal-rule',
  title: 'Divider',
  type: 'object',
  fields: [defineField({name: 'label', type: 'string', hidden: true})],
  preview: {prepare: () => ({title: 'Divider'})},
})
const body = () =>
  defineField({
    name: 'body',
    title: 'Content',
    type: 'array',
    of: [
      richBlock,
      defineArrayMember({type: 'table'}),
      defineArrayMember({type: 'horizontal-rule'}),
    ],
  })
const image = (name = 'image') =>
  defineField({
    name,
    type: 'image',
    options: {hotspot: true},
    fields: [
      defineField({
        name: 'alt',
        title: 'Alternative text',
        type: 'string',
        description:
          'Describe the image for screen readers. Leave blank only for decorative images.',
      }),
    ],
  })
const links = () =>
  defineField({name: 'links', type: 'array', of: [defineArrayMember({type: 'schoolLink'})]})
export const schoolCard = defineType({
  name: 'schoolCard',
  title: 'Card',
  type: 'object',
  fields: [
    defineField({name: 'title', type: 'string', validation: (r) => r.required()}),
    body(),
    image(),
    links(),
  ],
})
export const schoolTestimonial = defineType({
  name: 'schoolTestimonial',
  title: 'Testimonial',
  type: 'object',
  fields: [
    defineField({name: 'name', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'quote', type: 'text', validation: (r) => r.required()}),
  ],
})
export const schoolSection = defineType({
  name: 'schoolSection',
  title: 'Page section',
  type: 'object',
  fields: [
    defineField({name: 'heading', type: 'string'}),
    defineField({name: 'headingLink', title: 'Heading link', type: 'string'}),
    defineField({
      name: 'layout',
      type: 'string',
      initialValue: 'text',
      options: {
        list: [
          {title: 'Text', value: 'text'},
          {title: 'Cards', value: 'cards'},
          {title: 'Testimonials', value: 'testimonials'},
        ],
      },
      validation: (r) => r.required(),
    }),
    body(),
    image(),
    defineField({
      name: 'items',
      type: 'array',
      of: [defineArrayMember({type: 'schoolCard'})],
      hidden: ({parent}) => parent?.layout !== 'cards',
    }),
    defineField({
      name: 'testimonials',
      type: 'array',
      of: [defineArrayMember({type: 'schoolTestimonial'})],
      hidden: ({parent}) => parent?.layout !== 'testimonials',
    }),
  ],
  preview: {
    select: {title: 'heading', subtitle: 'layout'},
    prepare: ({title, subtitle}) => ({title: title || 'Section', subtitle}),
  },
})
export const schoolHero = defineType({
  name: 'schoolHero',
  title: 'Hero',
  type: 'object',
  fields: [
    defineField({name: 'eyebrow', type: 'string'}),
    defineField({name: 'subtitle', type: 'text', rows: 3}),
    links(),
    defineField({
      name: 'images',
        title: 'Cover photographs',
        description: 'The first image opens the page. Additional images can be browsed in order.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'image',
          options: {hotspot: true},
            fields: [
              defineField({name: 'alt', title: 'Alternative text', type: 'string'}),
              defineField({name: 'caption', type: 'string'}),
            ],
        }),
      ],
      validation: (r) => r.max(4),
    }),
  ],
})
export const schoolForm = defineType({
  name: 'schoolForm',
  title: 'Embedded form',
  type: 'object',
  fields: [
    defineField({name: 'title', type: 'string', validation: (r) => r.required()}),
    defineField({
      name: 'url',
      title: 'Jotform URL',
      type: 'url',
      validation: (r) =>
        r
          .required()
          .custom((value) =>
            !value || /^https:\/\/(?:www\.|form\.|pci\.)?jotform\.com\//.test(value)
              ? true
              : 'Use a secure Jotform URL.',
          ),
    }),
    defineField({name: 'enabled', type: 'boolean', initialValue: true}),
    defineField({
      name: 'statusMessage',
      title: 'Availability message',
      type: 'text',
      description: 'Shown above the form. Disable the form if it is closed.',
    }),
  ],
})
export const schoolFooterGroup = defineType({
  name: 'schoolFooterGroup',
  title: 'Footer column',
  type: 'object',
  fields: [defineField({name: 'title', type: 'string', validation: (r) => r.required()}), links()],
})
export const schoolPage = defineType({
  name: 'schoolPage',
  title: 'Page',
  type: 'document',
  groups: [
    {name: 'content', title: 'Content', default: true},
    {name: 'seo', title: 'Search & sharing'},
    {name: 'source', title: 'Source'},
  ],
  fields: [
    defineField({name: 'title', type: 'string', group: 'content', validation: (r) => r.required()}),
    defineField({
      name: 'heading',
      title: 'Page heading',
      type: 'string',
      group: 'content',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'slug',
      title: 'URL path',
      type: 'slug',
      group: 'content',
      options: {source: 'title'},
      description:
        'Use home for the homepage. Other values become /your-path. Nested paths are supported.',
      validation: (r) =>
        r.required().custom(async (value, context) => {
          if (!value?.current) return true
          if (!/^[\p{L}\p{N}]+(?:[-/][\p{L}\p{N}]+)*$/u.test(value.current))
            return 'Use words separated by hyphens or slashes.'
          if (['api', 'sitemap.xml', 'robots.txt', 'studio'].includes(value.current))
            return 'This URL is reserved.'
          const id = context.document?._id.replace(/^drafts\./, '')
          const count = await context
            .getClient({apiVersion: '2024-01-01'})
            .fetch(
              'count(*[_type == "schoolPage" && slug.current == $slug && !(_id in [$id,$draft])])',
              {slug: value.current, id, draft: `drafts.${id}`},
            )
          return count === 0 || 'Another page already uses this URL.'
        }),
    }),
    defineField({name: 'hero', type: 'schoolHero', group: 'content'}),
    defineField({
      name: 'sections',
      type: 'array',
      group: 'content',
      of: [defineArrayMember({type: 'schoolSection'})],
    }),
    defineField({
      name: 'forms',
      type: 'array',
      group: 'content',
      of: [defineArrayMember({type: 'schoolForm'})],
    }),
    defineField({name: 'seoTitle', type: 'string', group: 'seo'}),
    defineField({name: 'metaDescription', type: 'text', rows: 3, group: 'seo'}),
    {...image('ogImage'), group: 'seo'},
    defineField({
      name: 'noIndex',
      title: 'Hide from search engines',
      type: 'boolean',
      group: 'seo',
      initialValue: false,
    }),
    defineField({name: 'sourceUrl', type: 'url', group: 'source', readOnly: true}),
    defineField({name: 'sourceFile', type: 'string', group: 'source', readOnly: true}),
  ],
  preview: {select: {title: 'title', subtitle: 'slug.current'}},
})
export const schoolSettings = defineType({
  name: 'schoolSettings',
  title: 'Site settings',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'School name',
      type: 'string',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'siteUrl',
      title: 'Public website URL',
      type: 'url',
      validation: (r) => r.required(),
    }),
    defineField({name: 'description', type: 'text', rows: 3}),
    image('logo'),
    image('favicon'),
    defineField({
      name: 'navLinks',
      title: 'Header navigation',
      type: 'array',
      of: [defineArrayMember({type: 'schoolNav'})],
    }),
    defineField({
      name: 'footerGroups',
      title: 'Footer columns',
      type: 'array',
      of: [defineArrayMember({type: 'schoolFooterGroup'})],
    }),
    defineField({name: 'footerTagline', type: 'string'}),
    defineField({name: 'contactHeading', type: 'string'}),
    defineField({name: 'address', type: 'text', rows: 2}),
    defineField({name: 'phone', type: 'string'}),
    defineField({name: 'email', type: 'string', validation: (r) => r.email()}),
    defineField({name: 'copyright', type: 'string'}),
    defineField({name: 'footerCredits', type: 'array', of: [richBlock]}),
    defineField({
      name: 'mailingListForm',
      title: 'Mailing list form',
      type: 'schoolForm',
      description: 'Optional. Add the approved form URL to enable signups.',
    }),
  ],
})
export const schoolTypes = [
  schoolLink,
  schoolNav,
  cell,
  row,
  table,
  horizontalRule,
  schoolCard,
  schoolTestimonial,
  schoolSection,
  schoolHero,
  schoolForm,
  schoolFooterGroup,
  schoolPage,
  schoolSettings,
]
