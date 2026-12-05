import { Client, cacheExchange, fetchExchange } from 'urql'
import { BaseApi } from '../api/BaseApi'

// GraphQL for app data (Rails CohortlySchema at /graphql). Auth goes through
// BaseApi.authFetch: same in-memory access token and refresh as the REST calls.
// Make one client per signed-in user, so its cache never outlives the session.
export function createGraphqlClient() {
  return new Client({
    url: BaseApi.url('/graphql'),
    exchanges: [cacheExchange, fetchExchange],
    fetch: (input, init) => BaseApi.authFetch(String(input), init),
    preferGetMethod: false,
  })
}
