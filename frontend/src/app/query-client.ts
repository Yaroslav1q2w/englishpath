import { QueryClient } from '@tanstack/react-query'
import { ApiError } from '@/shared/api'

const MAX_RETRIES = 2

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Our mistake (4xx) won't go away on its own, a network or server failure can.
        retry: (failureCount, error) =>
          failureCount < MAX_RETRIES &&
          !(error instanceof ApiError && error.status < 500),
      },
    },
  })
}
