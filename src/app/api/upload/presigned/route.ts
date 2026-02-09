// src/app/api/upload/presigned/route.ts

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/auth'
import { getPresignedUploadUrl, generateS3Key, UPLOAD_BUCKET } from '@/lib/aws/s3'

const schema = z.object({
  orderId: z.string(),
  fileName: z.string(),
  fileType: z.string().refine(type => type.startsWith('image/'), 'Must be an image'),
  fileSize: z.number().max(10 * 1024 * 1024, 'Max 10MB'),
})

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { orderId, fileName, fileType, fileSize } = schema.parse(body)

    // Verify order belongs to user
    const order = await prisma.order.findFirst({
      where: { id: orderId, userId: session.user.id },
      include: { _count: { select: { inputImages: true } } },
    })

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    // Check image limit (max 12)
    if (order._count.inputImages >= 12) {
      return NextResponse.json({ error: 'Maximum 12 images allowed' }, { status: 400 })
    }

    // Generate S3 key and presigned URL
    const s3Key = generateS3Key('upload', orderId, fileName)
    const presignedUrl = await getPresignedUploadUrl({
      key: s3Key,
      bucket: UPLOAD_BUCKET,
      contentType: fileType,
      expiresIn: 3600,
    })

    // Create input image record
    const inputImage = await prisma.inputImage.create({
      data: {
        orderId,
        originalName: fileName,
        s3Key,
        s3Bucket: UPLOAD_BUCKET,
        url: `https://${UPLOAD_BUCKET}.s3.amazonaws.com/${s3Key}`,
        fileSize,
        mimeType: fileType,
      },
    })

    // Update order status
    await prisma.order.update({
      where: { id: orderId },
      data: { status: 'UPLOADING' },
    })

    return NextResponse.json({
      presignedUrl,
      imageId: inputImage.id,
      s3Key,
    })
  } catch (error) {
    console.error('[Upload] Presigned URL error:', error)
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }
}