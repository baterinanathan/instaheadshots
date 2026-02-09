// src/lib/aws/s3.ts

import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { awsConfig } from './config'

const s3Client = new S3Client(awsConfig)

// Bucket names from environment
const UPLOAD_BUCKET = process.env.AWS_S3_UPLOAD_BUCKET!
const OUTPUT_BUCKET = process.env.AWS_S3_OUTPUT_BUCKET!

// ============================================
// PRESIGNED URLS
// ============================================

interface PresignedUrlParams {
  key: string
  bucket?: string
  expiresIn?: number // seconds
  contentType?: string
}

export async function getPresignedUploadUrl(
  params: PresignedUrlParams
): Promise<string> {
  const { key, bucket = UPLOAD_BUCKET, expiresIn = 3600, contentType } = params

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: contentType,
  })

  const url = await getSignedUrl(s3Client, command, { expiresIn })
  
  console.log(`[S3] Generated presigned upload URL for: ${key}`)
  return url
}

export async function getPresignedDownloadUrl(
  params: PresignedUrlParams
): Promise<string> {
  const { key, bucket = OUTPUT_BUCKET, expiresIn = 3600 } = params

  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: key,
  })

  const url = await getSignedUrl(s3Client, command, { expiresIn })
  
  console.log(`[S3] Generated presigned download URL for: ${key}`)
  return url
}

// ============================================
// FILE OPERATIONS
// ============================================

interface UploadParams {
  key: string
  body: Buffer | Uint8Array | string
  bucket?: string
  contentType?: string
  metadata?: Record<string, string>
}

export async function uploadFile(params: UploadParams): Promise<string> {
  const { key, body, bucket = OUTPUT_BUCKET, contentType, metadata } = params

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: body,
    ContentType: contentType,
    Metadata: metadata,
  })

  await s3Client.send(command)
  
  const url = `https://${bucket}.s3.${awsConfig.region}.amazonaws.com/${key}`
  console.log(`[S3] Uploaded file: ${url}`)
  
  return url
}

export async function downloadFile(
  key: string,
  bucket: string = OUTPUT_BUCKET
): Promise<Buffer> {
  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: key,
  })

  const response = await s3Client.send(command)
  
  if (!response.Body) {
    throw new Error(`No body in S3 response for key: ${key}`)
  }

  // Convert stream to buffer
  const chunks: Uint8Array[] = []
  for await (const chunk of response.Body as any) {
    chunks.push(chunk)
  }
  
  return Buffer.concat(chunks)
}

export async function deleteFile(
  key: string,
  bucket: string = OUTPUT_BUCKET
): Promise<void> {
  const command = new DeleteObjectCommand({
    Bucket: bucket,
    Key: key,
  })

  await s3Client.send(command)
  console.log(`[S3] Deleted file: ${key}`)
}

export async function fileExists(
  key: string,
  bucket: string = OUTPUT_BUCKET
): Promise<boolean> {
  try {
    const command = new HeadObjectCommand({
      Bucket: bucket,
      Key: key,
    })
    await s3Client.send(command)
    return true
  } catch (error: any) {
    if (error.name === 'NotFound') {
      return false
    }
    throw error
  }
}

// ============================================
// HELPER FUNCTIONS
// ============================================

export function generateS3Key(
  type: 'upload' | 'headshot' | 'thumbnail',
  orderId: string,
  filename: string
): string {
  const timestamp = Date.now()
  const sanitizedFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_')
  
  switch (type) {
    case 'upload':
      return `uploads/${orderId}/${timestamp}-${sanitizedFilename}`
    case 'headshot':
      return `headshots/${orderId}/${timestamp}-${sanitizedFilename}`
    case 'thumbnail':
      return `thumbnails/${orderId}/${timestamp}-${sanitizedFilename}`
    default:
      return `misc/${orderId}/${timestamp}-${sanitizedFilename}`
  }
}

export function getPublicUrl(key: string, bucket: string = OUTPUT_BUCKET): string {
  return `https://${bucket}.s3.${awsConfig.region}.amazonaws.com/${key}`
}

export { s3Client, UPLOAD_BUCKET, OUTPUT_BUCKET }