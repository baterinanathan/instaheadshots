// src/app/api/payment/webhook/route.ts

import { NextRequest, NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { prisma } from '@/lib/prisma'
import { stripe } from '@/lib/stripe'

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = headers().get('stripe-signature')!

  let event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (error) {
    console.error('[Webhook] Signature verification failed:', error)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object

    const orderId = session.metadata?.orderId
    if (!orderId) {
      console.error('[Webhook] No orderId in metadata')
      return NextResponse.json({ error: 'No orderId' }, { status: 400 })
    }

    // Update order as paid
    await prisma.order.update({
      where: { id: orderId },
      data: {
        status: 'COMPLETED',
        paidAt: new Date(),
        stripePaymentIntentId: session.payment_intent as string,
        amountCents: session.amount_total,
        // Set expiration for 30 days
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    })

    console.log(`[Webhook] Order ${orderId} marked as paid`)

    // TODO: Send confirmation email
  }

  return NextResponse.json({ received: true })
}