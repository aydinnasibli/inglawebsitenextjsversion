/**
 * Public hostname of this project's Vercel Blob store, derived from
 * BLOB_READ_WRITE_TOKEN ("vercel_blob_rw_<storeId>_<secret>" → "<storeid>.public.blob.vercel-storage.com").
 * Used to accept images only from our own store, not any Vercel customer's.
 * Null when the token isn't available (then callers fall back to the generic
 * *.public.blob.vercel-storage.com suffix).
 */
export function ownBlobHost(): string | null {
    const storeId = process.env.BLOB_READ_WRITE_TOKEN?.split('_')[3]
    return storeId && /^[A-Za-z0-9]+$/.test(storeId) ? `${storeId.toLowerCase()}.public.blob.vercel-storage.com` : null
}

export const BLOB_HOST_SUFFIX = '.public.blob.vercel-storage.com'
