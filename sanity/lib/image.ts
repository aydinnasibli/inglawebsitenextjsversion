import { createImageUrlBuilder } from '@sanity/image-url'
import type { SanityImageSource } from '@sanity/image-url'

import { dataset, projectId } from '../env'

// Built from plain project details rather than the configured client: URL building
// needs nothing else, and importing the client would pull @sanity/client into every
// browser bundle that renders a CMS image.
const builder = createImageUrlBuilder({ projectId, dataset })

export function urlFor(source: SanityImageSource) {
  return builder.image(source)
}
