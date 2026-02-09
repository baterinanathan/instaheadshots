// src/app/api/orders/[id]/status/route.ts

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/auth'

interface RouteParams {
  params: { id: string }
}

// GET /api/orders/[id]/status - Get order status (for polling)
export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const order = await prisma.order.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
      select: {
        id: true,
        status: true,
        trainingStatus: true,
        trainingStartedAt: true,
        trainingCompletedAt: true,
        generationStartedAt: true,
        generationCompletedAt: true,
        _count: {
          select: {
            inputImages: { where: { isValid: true } },
            headshots: true,
          },
        },
      },
    })
    
    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      )
    }
    
    // Calculate progress percentage
    let progress = 0
    let stage = ''
    
    switch (order.status) {
      case 'CREATED':
      case 'UPLOADING':
        progress = 0
        stage = 'Waiting for uploads'
        break
      case 'VALIDATING':
        progress = 10
        stage = 'Validating images'
        break
      case 'READY_FOR_TRAINING':
        progress = 15
        stage = 'Ready to train'
        break
      case 'TRAINING':
        progress = 30
        stage = 'Training AI model'
        break
      case 'READY_FOR_GENERATION':
        progress = 50
        stage = 'Model trained'
        break
      case 'GENERATING':
        // Estimate based on headshots generated
        const generationProgress = Math.min(
          45,
          (order._count.headshots / 50) * 45
        )
        progress = 50 + generationProgress
        stage = `Generating headshots (${order._count.headshots} created)`
        break
      case 'PREVIEW':
      case 'COMPLETED':
        progress = 100
        stage = 'Complete'
        break
      case 'TRAINING_FAILED':
      case 'GENERATION_FAILED':
        progress = 0
        stage = 'Failed'
        break
      default:
        progress = 0
        stage = order.status
    }
    
    return NextResponse.json({
      id: order.id,
      status: order.status,
      progress,
      stage,
      validImageCount: order._count.inputImages,
      headshotCount: order._count.headshots,
      trainingStartedAt: order.trainingStartedAt,
      trainingCompletedAt: order.trainingCompletedAt,
      generationStartedAt: order.generationStartedAt,
      generationCompletedAt: order.generationCompletedAt,
    })
  } catch (error) {
    console.error('[API] Failed to get order status:', error)
    return NextResponse.json(
      { error: 'Failed to get order status' },
      { status: 500 }
    )
  }
}