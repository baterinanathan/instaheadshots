// src/services/generation.ts

import { generateHeadshot } from '@/lib/aws/bedrock'
import { uploadFile, generateS3Key, OUTPUT_BUCKET } from '@/lib/aws/s3'
import { prisma } from '@/lib/prisma'
import { getStyleById, HeadshotStyle } from '@/styles/headshot-styles'

interface GenerationOptions {
  orderId: string
  styleIds: string[]
  personDescription: string
  headshotsPerStyle: number
}

export async function generateHeadshotsForOrder(options: GenerationOptions): Promise<void> {
  const { orderId, styleIds, personDescription, headshotsPerStyle } = options

  console.log(`[Generation] Starting for order: ${orderId}`)
  console.log(`[Generation] Styles: ${styleIds.length}, Per style: ${headshotsPerStyle}`)

  // Update order status
  await prisma.order.update({
    where: { id: orderId },
    data: {
      status: 'GENERATING',
      generationStartedAt: new Date(),
    },
  })

  let successCount = 0
  let failCount = 0

  for (const styleId of styleIds) {
    const style = getStyleById(styleId)
    if (!style) {
      console.warn(`[Generation] Style not found: ${styleId}`)
      continue
    }

    console.log(`[Generation] Processing style: ${style.name}`)

    for (let i = 0; i < headshotsPerStyle; i++) {
      try {
        // Generate a unique seed for variety
        const seed = Math.floor(Math.random() * 4294967295)

        // Replace {PERSON} placeholder with actual description
        const prompt = style.prompt.replace('{PERSON}', personDescription)

        console.log(`[Generation] Generating ${style.name} #${i + 1}`)

        // Generate the image using Bedrock
        const { imageBase64 } = await generateHeadshot(
          { ...style, prompt },
          personDescription,
          { seed, useSDXL: true }
        )

        // Convert base64 to buffer
        const imageBuffer = Buffer.from(imageBase64, 'base64')

        // Upload to S3
        const s3Key = generateS3Key('headshot', orderId, `${styleId}-${i}-${seed}.png`)
        const url = await uploadFile({
          key: s3Key,
          body: imageBuffer,
          bucket: OUTPUT_BUCKET,
          contentType: 'image/png',
          metadata: {
            orderId,
            styleId,
            seed: seed.toString(),
          },
        })

        // Create headshot record
        await prisma.headshot.create({
          data: {
            orderId,
            s3Key,
            s3Bucket: OUTPUT_BUCKET,
            url,
            styleId,
            styleName: style.name,
            prompt,
            seed,
            width: 1024,
            height: 1024,
            fileSize: imageBuffer.length,
          },
        })

        successCount++
        console.log(`[Generation] ✓ Created headshot ${successCount}`)

      } catch (error) {
        failCount++
        console.error(`[Generation] ✗ Failed to generate ${style.name} #${i + 1}:`, error)
        // Continue with next image
      }
    }
  }

  // Update order status
  const finalStatus = failCount === 0 ? 'PREVIEW' : (successCount > 0 ? 'PREVIEW' : 'GENERATION_FAILED')

  await prisma.order.update({
    where: { id: orderId },
    data: {
      status: finalStatus,
      generationCompletedAt: new Date(),
    },
  })

  console.log(`[Generation] Complete for order ${orderId}: ${successCount} success, ${failCount} failed`)
}

// Alternative: Generate without fine-tuning (simpler approach)
export async function generateGenericHeadshots(options: {
  orderId: string
  styleIds: string[]
  gender: 'male' | 'female'
  ethnicity?: string
  ageRange?: string
  headshotsPerStyle: number
}): Promise<void> {
  const { orderId, styleIds, gender, ethnicity, ageRange, headshotsPerStyle } = options

  // Build a generic person description
  const personDescription = buildPersonDescription({ gender, ethnicity, ageRange })

  await generateHeadshotsForOrder({
    orderId,
    styleIds,
    personDescription,
    headshotsPerStyle,
  })
}

function buildPersonDescription(params: {
  gender: 'male' | 'female'
  ethnicity?: string
  ageRange?: string
}): string {
  const { gender, ethnicity, ageRange } = params

  let description = `a ${gender === 'male' ? 'man' : 'woman'}`

  if (ageRange) {
    description = `a ${ageRange} ${gender === 'male' ? 'man' : 'woman'}`
  }

  if (ethnicity) {
    description = `${description} of ${ethnicity} descent`
  }

  return description
}