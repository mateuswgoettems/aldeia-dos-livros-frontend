import type { CodegenConfig } from '@graphql-codegen/cli'

const config: CodegenConfig = {
  // schema.graphql is the backend schema published to GraphOS @dev, kept in
  // sync by .github/workflows/schema-sync.yml. CODEGEN_SCHEMA can point at
  // another SDL file or a running API (e.g. http://localhost:3000/graphql)
  // while working on both sides at once.
  schema: process.env.CODEGEN_SCHEMA ?? 'schema.graphql',
  documents: ['src/gql/**/*.gql', 'src/**/*.{tsx,ts}'],
  generates: {
    'src/gql/__generated__/': {
      preset: 'client',
      presetConfig: {
        fragmentMasking: false,
      },
    },
  },
}

export default config
