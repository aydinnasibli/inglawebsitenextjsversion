import { handleUpload, type HandleUploadBody } from '@vercel/blob/client'
import { NextResponse } from 'next/server'

import { getAdmin } from '@/lib/admin/auth'

const IMAGE_TYPES =['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']
const MAX_BYTES = 15 * 1024 * 1024
const NOT_AUTHORIZED = 'Şəkil yükləmək üçün icazəniz yoxdur. Yenidən daxil olun.'

/**
 * Issues short-lived Vercel Blob upload tokens to signed-in admins. The browser
 * then uploads straight to Blob, so large photos never pass through a server
 * function (which caps request bodies at 4.5 MB). SVG is excluded on purpose:
 * it can carry scripts.
 */
export async function POST(request: Request) {
    try {
        const body = (await request.json()) as HandleUploadBody
        const json = await handleUpload({
            body,
            request,
            onBeforeGenerateToken: async () => {
                if (!(await getAdmin())) throw new Error(NOT_AUTHORIZED)
                return {
                    allowedContentTypes: IMAGE_TYPES,
                    maximumSizeInBytes: MAX_BYTES,
                    addRandomSuffix: true,
                }
            },
        })
        return NextResponse.json(json)
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Yükləmə alınmadı.'
        return NextResponse.json({ error: message }, { status: message === NOT_AUTHORIZED ? 401 : 400 })
    }
}
