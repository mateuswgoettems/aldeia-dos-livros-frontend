import type { CodegenConfig } from '@graphql-codegen/cli'

const config: CodegenConfig = {
  schema: process.env.NEXT_PUBLIC_GRAPHQL_URL ?? 'http://localhost:3000/graphql',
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
