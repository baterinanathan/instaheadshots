// src/services/image-validation.ts

import { analyzeImageWithClaude } from '@/lib/aws/bedrock'
import { downloadFile, UPLOAD_BUCKET } from '@/lib/aws/s3'
import { prisma } from '@/lib/prisma'

export interface ValidationResult {
  isValid: boolean
  faceDetected: boolean
  quality: 'low' | 'medium' | 'high'
  issues: string[]
  suggestions: string[]
}

export async function validateImage(s3Key: string): Promise<ValidationResult> {
  console.log(`[Validation] Analyzing: ${s3Key}`)

  // Download image from S3
  const imageBuffer = await downloadFile(s3Key, UPLOAD_BUCKET)
  const imageBase64 = imageBuffer.toString('base64')

  // Analyze with Claude
  const analysis = await analyzeImageWithClaude(imageBase64, 'image/jpeg')

  return {
    isValid: analysis.isSuitableForTraining && analysis.faceDetected && analysis.faceCount === 1,
    faceDetected: analysis.faceDetected,
    quality: analysis.quality,
    issues: analysis.issues,
    suggestions: analysis.suggestions,
  }
}

export async function validateAllOrderImages(orderId: string) {
  const images = await prisma.inputImage.findMany({ where: { orderId } })
  let validCount = 0

  for (const image of images) {
    const result = await validateImage(image.s3Key)
    
    await prisma.inputImage.update({
      where: { id: image.id },
      data: {
        isValid: result.isValid,
        faceDetected: result.faceDetected,
        qualityScore: result.quality === 'high' ? 90 : result.quality === 'medium' ? 60 : 30,
        validationErrors: result.issues,
      },
    })

    if (result.isValid) validCount++
  }

  // Need at least 6 valid images
  const isReady = validCount >= 6
  await prisma.order.update({
    where: { id: orderId },
    data: { status: isReady ? 'READY_FOR_TRAINING' : 'VALIDATING' },
  })

  return { validCount, totalCount: images.length, isReady }
}