import type { CodegenConfig } from '@graphql-codegen/cli'

// npm run codegen: turns the Rails schema (schema.graphql in the cohortly
// repo, written by `bin/rails graphql:schema:dump`) and the graphql(`...`)
// queries in src into typed documents under src/gql. The output is
// committed, so building doesn't need the backend repo.
const config: CodegenConfig = {
  schema: process.env.GRAPHQL_SCHEMA ?? '../cohortly/schema.graphql',
  documents: ['src/**/*.{ts,tsx}', '!src/gql/**'],
  generates: {
    'src/gql/': {
      preset: 'client',
      // Rails' ISO8601DateTime arrives as a string like "2027-01-10T10:00:00Z".
      config: { useTypeImports: true, scalars: { ISO8601DateTime: 'string' } },
      presetConfig: { fragmentMasking: false },
    },
  },
}

export default config
