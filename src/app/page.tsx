// src/app/page.tsx

import Link from 'next/link'
import { Sparkles, Upload, Clock, Download, Star, Shield, Check } from 'lucide-react'

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-slate-950/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">HeadshotAI</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-slate-400 hover:text-white transition-colors">
              Log In
            </Link>
            <Link
              href="/create"
              className="px-5 py-2.5 bg-white text-slate-900 rounded-full font-semibold text-sm hover:bg-slate-100 transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 mb-8">
            <Sparkles className="w-4 h-4 text-violet-400" />
            <span className="text-violet-300 text-sm font-medium">AI-Powered Professional Headshots</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Turn Your Selfies Into
            <span className="block bg-gradient-to-r from-violet-400 via-fuchsia-400 to-indigo-400 bg-clip-text text-transparent">
              Professional Headshots
            </span>
          </h1>

          <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto">
            Upload a few photos and our AI creates stunning professional headshots in 15 minutes.
            No studio visit needed. 10x cheaper than traditional photography.
          </p>

          <Link
            href="/create"
            className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-full font-semibold text-lg hover:from-violet-500 hover:to-indigo-500 transition-all shadow-lg shadow-violet-500/25"
          >
            Create Your Headshots
            <Sparkles className="w-5 h-5" />
          </Link>

          <p className="mt-4 text-slate-500 text-sm">Pay only if you love the results</p>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-6 bg-slate-900/50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-white text-center mb-16">How It Works</h2>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Upload,
                title: 'Upload Photos',
                description: 'Upload 6-12 selfies from different angles. Our AI learns your unique features.',
              },
              {
                icon: Clock,
                title: 'AI Processing',
                description: 'Our AI analyzes your photos and generates professional headshots in 15 minutes.',
              },
              {
                icon: Download,
                title: 'Download',
                description: 'Get 50-200 studio-quality headshots in various professional styles.',
              },
            ].map((step, idx) => (
              <div key={idx} className="relative">
                <div className="bg-slate-800/50 rounded-3xl p-8 border border-slate-700/50">
                  <div className="absolute -top-4 -left-4 w-10 h-10 rounded-full bg-violet-600 flex items-center justify-center text-white font-bold">
                    {idx + 1}
                  </div>
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500/20 to-indigo-500/20 flex items-center justify-center mb-6">
                    <step.icon className="w-7 h-7 text-violet-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-3">{step.title}</h3>
                  <p className="text-slate-400">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-white text-center mb-4">Simple Pricing</h2>
          <p className="text-slate-400 text-center mb-16">10x cheaper than a professional photoshoot</p>

          <div className="bg-gradient-to-br from-slate-800 to-slate-800/50 rounded-3xl p-8 md:p-12 border border-slate-700/50">
            <div className="flex items-center justify-between flex-wrap gap-6 mb-8">
              <div>
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-5xl font-bold text-white">$59</span>
                  <span className="text-slate-500 line-through">$100</span>
                  <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm">Save 41%</span>
                </div>
                <p className="text-slate-400">One-time payment</p>
              </div>
              <Link
                href="/create"
                className="px-8 py-4 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-full font-semibold text-lg"
              >
                Get Started
              </Link>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {[
                '50 professional headshots',
                '5 different styles',
                'Ready in 15 minutes',
                'High-resolution downloads',
                'Commercial usage rights',
                '30-day storage',
              ].map((feature) => (
                <div key={feature} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-violet-500/20 flex items-center justify-center">
                    <Check className="w-4 h-4 text-violet-400" />
                  </div>
                  <span className="text-slate-300">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-slate-800">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-slate-500 text-sm">© 2024 HeadshotAI. All rights reserved.</p>
        </div>
      </footer>
    </main>
  )
}