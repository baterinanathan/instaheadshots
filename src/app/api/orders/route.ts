// src/app/api/orders/route.ts

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/auth'

// Validation schema for creating orders
const createOrderSchema = z.object({
  packageType: z.enum(['STARTER', 'STANDARD', 'PREMIUM']).default('STANDARD'),
  selectedStyles: z.array(z.string()).min(1).max(20),
})

// GET /api/orders - List user's orders
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const orders = await prisma.order.findMany({
      where: {
        userId: session.user.id,
        deletedAt: null,
      },
      include: {
        _count: {
          select: {
            inputImages: true,
            headshots: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })
    
    return NextResponse.json({ orders })
  } catch (error) {
    console.error('[API] Failed to list orders:', error)
    return NextResponse.json(
      { error: 'Failed to list orders' },
      { status: 500 }
    )
  }
}

// POST /api/orders - Create new order
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const body = await request.json()
    const validatedData = createOrderSchema.parse(body)
    
    // Determine package details
    const packageDetails = {
      STARTER: { headshotCount: 50, styleCount: 5, priceCents: 3900 },
      STANDARD: { headshotCount: 100, styleCount: 10, priceCents: 5900 },
      PREMIUM: { headshotCount: 200, styleCount: 20, priceCents: 9900 },
    }[validatedData.packageType]
    
    // Create the order
    const order = await prisma.order.create({
      data: {
        userId: session.user.id,
        status: 'CREATED',
        packageType: validatedData.packageType,
        headshotCount: packageDetails.headshotCount,
        styleCount: packageDetails.styleCount,
        selectedStyles: validatedData.selectedStyles.slice(0, packageDetails.styleCount),
        amountCents: packageDetails.priceCents,
      },
    })
    
    console.log(`[API] Created order: ${order.id} for user: ${session.user.id}`)
    
    return NextResponse.json({
      order: {
        id: order.id,
        status: order.status,
        packageType: order.packageType,
        headshotCount: order.headshotCount,
        styleCount: order.styleCount,
        selectedStyles: order.selectedStyles,
        createdAt: order.createdAt,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }
    
    console.error('[API] Failed to create order:', error)
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    )
  }
}