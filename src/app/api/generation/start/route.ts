// src/app/api/generation/start/route.ts

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/auth'
import { sendGenerationJob } from '@/lib/aws/sqs'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { orderId } = await request.json()

    // Get order and verify ownership
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId: session.user.id,
        status: { in: ['READY_FOR_TRAINING', 'READY_FOR_GENERATION'] },
      },
      include: {
        inputImages: { where: { isValid: true } },
      },
    })

    if (!order) {
      return NextResponse.json({ error: 'Order not found or not ready' }, { status: 404 })
    }

    if (order.inputImages.length < 6) {
      return NextResponse.json({ error: 'Need at least 6 valid images' }, { status: 400 })
    }

    // Calculate headshots per style
    const headshotsPerStyle = Math.floor(order.headshotCount / order.selectedStyles.length)

    // Queue the generation job
    await sendGenerationJob({
      orderId: order.id,
      userId: session.user.id,
      styleIds: order.selectedStyles,
      personDescription: 'professional person', // Will be enhanced with training
      headshotCount: order.headshotCount,
    })

    // Update order status
    await prisma.order.update({
      where: { id: orderId },
      data: { status: 'GENERATING', generationStartedAt: new Date() },
    })

    return NextResponse.json({
      success: true,
      message: 'Generation started',
      estimatedMinutes: 15,
    })
  } catch (error) {
    console.error('[API] Generation start error:', error)
    return NextResponse.json({ error: 'Failed to start generation' }, { status: 500 })
  }
}