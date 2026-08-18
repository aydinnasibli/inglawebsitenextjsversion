import { createClient } from 'next-sanity'

import { apiVersion, dataset, projectId } from '../env'

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  // All reads are public, unauthenticated, and already wrapped in 10-minute ISR,
  // so the CDN is strictly faster and cheaper. Set this back to false if a token
  // or draft/preview mode is ever introduced.
  useCdn: true,
})
