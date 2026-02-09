// src/lib/stripe.ts

import Stripe from 'stripe'

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY is not set')
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2023-10-16',
  typescript: true,
})

export const PRICES = {
  STARTER: {
    amount: 3900, // $39.00
    name: 'Starter Package',
    description: '50 headshots, 5 styles',
  },
  STANDARD: {
    amount: 5900, // $59.00
    name: 'Standard Package',
    description: '100 headshots, 10 styles',
  },
  PREMIUM: {
    amount: 9900, // $99.00
    name: 'Premium Package',
    description: '200 headshots, 20 styles',
  },
}