import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemaTypes'
const projectId = process.env.SANITY_STUDIO_PROJECT_ID
const dataset = process.env.SANITY_STUDIO_DATASET
if (!projectId || !dataset)
  throw new Error('Start Studio using npm run dev, build, or deploy so the root .env is loaded.')
export default defineConfig({
  name: 'default',
  title: 'Tarbiyah Elementary',
  projectId,
  dataset,
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Website content')
          .items([
            S.listItem()
              .title('Site settings')
              .child(S.document().schemaType('schoolSettings').documentId('schoolSettings')),
            S.divider(),
            S.documentTypeListItem('schoolPage').title('Pages'),
          ]),
    }),
    visionTool(),
  ],
  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter((t) => t.schemaType !== 'schoolSettings'),
  },
  document: {
    actions: (actions, context) =>
      context.schemaType === 'schoolSettings'
        ? actions.filter((a) => !['delete', 'duplicate', 'unpublish'].includes(a.action || ''))
        : actions,
  },
})
