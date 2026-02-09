// src/app/api/orders/[id]/route.ts

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/auth'

interface RouteParams {
  params: { id: string }
}

// GET /api/orders/[id] - Get order details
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
        deletedAt: null,
      },
      include: {
        inputImages: {
          select: {
            id: true,
            originalName: true,
            url: true,
            isValid: true,
            faceDetected: true,
            qualityScore: true,
            createdAt: true,
          },
        },
        headshots: {
          select: {
            id: true,
            url: true,
            thumbnailUrl: true,
            styleId: true,
            styleName: true,
            isFavorite: true,
            createdAt: true,
          },
          orderBy: {
            createdAt: 'desc',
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
    
    return NextResponse.json({ order })
  } catch (error) {
    console.error('[API] Failed to get order:', error)
    return NextResponse.json(
      { error: 'Failed to get order' },
      { status: 500 }
    )
  }
}

// PATCH /api/orders/[id] - Update order
export async function PATCH(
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
    
    const body = await request.json()
    
    // Verify order belongs to user
    const existingOrder = await prisma.order.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
        deletedAt: null,
      },
    })
    
    if (!existingOrder) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      )
    }
    
    // Only allow updates to certain fields based on status
    const allowedUpdates: Record<string, string[]> = {
      CREATED: ['selectedStyles'],
      UPLOADING: ['selectedStyles'],
    }
    
    const allowed = allowedUpdates[existingOrder.status] || []
    const updateData: any = {}
    
    for (const key of allowed) {
      if (body[key] !== undefined) {
        updateData[key] = body[key]
      }
    }
    
    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: 'No valid updates provided' },
        { status: 400 }
      )
    }
    
    const updatedOrder = await prisma.order.update({
      where: { id: params.id },
      data: updateData,
    })
    
    return NextResponse.json({ order: updatedOrder })
  } catch (error) {
    console.error('[API] Failed to update order:', error)
    return NextResponse.json(
      { error: 'Failed to update order' },
      { status: 500 }
    )
  }
}

// DELETE /api/orders/[id] - Cancel/delete order
export async function DELETE(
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
        deletedAt: null,
      },
    })
    
    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      )
    }
    
    // Only allow deletion of unpaid orders
    if (order.paidAt) {
      return NextResponse.json(
        { error: 'Cannot delete paid orders' },
        { status: 400 }
      )
    }
    
    // Soft delete
    await prisma.order.update({
      where: { id: params.id },
      data: {
        status: 'CANCELLED',
        deletedAt: new Date(),
      },
    })
    
    // TODO: Clean up S3 files
    
    console.log(`[API] Deleted order: ${params.id}`)
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[API] Failed to delete order:', error)
    return NextResponse.json(
      { error: 'Failed to delete order' },
      { status: 500 }
    )
  }
}