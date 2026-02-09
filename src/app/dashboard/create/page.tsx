// src/app/(dashboard)/create/page.tsx
'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useDropzone } from 'react-dropzone'
import { Upload, X, Check, Sparkles, Camera } from 'lucide-react'
import { HEADSHOT_STYLES } from '@/styles/headshot-styles'

type Step = 'upload' | 'styles' | 'processing' | 'results'

export default function CreatePage() {
  const router = useRouter()
  const [step, setStep] = useState<Step>('upload')
  const [files, setFiles] = useState<File[]>([])
  const [selectedStyles, setSelectedStyles] = useState<string[]>([])
  const [orderId, setOrderId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setFiles(prev => [...prev, ...acceptedFiles].slice(0, 12))
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] },
    maxFiles: 12,
    maxSize: 10 * 1024 * 1024, // 10MB
  })

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  const toggleStyle = (styleId: string) => {
    setSelectedStyles(prev =>
      prev.includes(styleId)
        ? prev.filter(s => s !== styleId)
        : [...prev, styleId].slice(0, 5)
    )
  }

  const handleCreateOrder = async () => {
    setIsLoading(true)
    try {
      // Create order
      const orderRes = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          packageType: 'STANDARD',
          selectedStyles,
        }),
      })
      const { order } = await orderRes.json()
      setOrderId(order.id)

      // Upload each file
      for (const file of files) {
        // Get presigned URL
        const presignedRes = await fetch('/api/upload/presigned', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: order.id,
            fileName: file.name,
            fileType: file.type,
            fileSize: file.size,
          }),
        })
        const { presignedUrl } = await presignedRes.json()

        // Upload to S3
        await fetch(presignedUrl, {
          method: 'PUT',
          body: file,
          headers: { 'Content-Type': file.type },
        })
      }

      // Start generation
      await fetch('/api/generation/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: order.id }),
      })

      setStep('processing')
    } catch (error) {
      console.error('Error creating order:', error)
      alert('Failed to create order. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 py-12 px-6">
      <div className="max-w-3xl mx-auto">
        {/* Progress Steps */}
        <div className="flex items-center gap-4 mb-12">
          {['Upload', 'Styles', 'Generate'].map((label, idx) => {
            const stepIndex = ['upload', 'styles', 'processing'].indexOf(step)
            const isComplete = idx < stepIndex
            const isCurrent = idx === stepIndex

            return (
              <div key={label} className="flex items-center gap-3 flex-1">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm ${
                    isComplete || isCurrent ? 'bg-violet-600 text-white' : 'bg-slate-800 text-slate-500'
                  }`}
                >
                  {isComplete ? <Check className="w-5 h-5" /> : idx + 1}
                </div>
                <span className={isComplete || isCurrent ? 'text-white' : 'text-slate-500'}>
                  {label}
                </span>
                {idx < 2 && <div className="flex-1 h-px bg-slate-800" />}
              </div>
            )
          })}
        </div>

        {/* Upload Step */}
        {step === 'upload' && (
          <div>
            <h1 className="text-4xl font-bold text-white mb-4">Upload Your Photos</h1>
            <p className="text-slate-400 mb-8">
              Upload 6-12 photos from different angles for best results.
            </p>

            {/* Dropzone */}
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-3xl p-12 text-center cursor-pointer transition-all ${
                isDragActive
                  ? 'border-violet-500 bg-violet-500/5'
                  : 'border-slate-700 hover:border-slate-600'
              }`}
            >
              <input {...getInputProps()} />
              <Camera className="w-16 h-16 text-slate-500 mx-auto mb-4" />
              <p className="text-white text-lg mb-2">Drag & drop your photos here</p>
              <p className="text-slate-500 text-sm">or click to browse • JPG, PNG • Max 10MB</p>
            </div>

            {/* Preview Grid */}
            {files.length > 0 && (
              <div className="mt-8">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-white">{files.length} photos uploaded</span>
                  <span className="text-slate-500">
                    {files.length < 6 ? `Add ${6 - files.length} more` : 'Ready!'}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-4">
                  {files.map((file, idx) => (
                    <div key={idx} className="relative aspect-square rounded-xl overflow-hidden group">
                      <img
                        src={URL.createObjectURL(file)}
                        alt={`Upload ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        onClick={() => removeFile(idx)}
                        className="absolute top-2 right-2 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-4 h-4 text-white" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={() => setStep('styles')}
              disabled={files.length < 6}
              className={`mt-8 w-full py-4 rounded-full font-semibold text-lg transition-all ${
                files.length >= 6
                  ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              Continue to Styles
            </button>
          </div>
        )}

        {/* Styles Step */}
        {step === 'styles' && (
          <div>
            <h1 className="text-4xl font-bold text-white mb-4">Choose Your Styles</h1>
            <p className="text-slate-400 mb-8">Select up to 5 styles for your headshots.</p>

            <div className="grid md:grid-cols-2 gap-4 mb-8">
              {HEADSHOT_STYLES.slice(0, 10).map((style) => (
                <button
                  key={style.id}
                  onClick={() => toggleStyle(style.id)}
                  className={`p-6 rounded-2xl text-left transition-all ${
                    selectedStyles.includes(style.id)
                      ? 'bg-violet-600/20 border-2 border-violet-500'
                      : 'bg-slate-800/50 border-2 border-transparent hover:border-slate-700'
                  }`}
                >
                  <h3 className="text-white font-semibold mb-1">{style.name}</h3>
                  <p className="text-slate-400 text-sm">{style.description}</p>
                  {selectedStyles.includes(style.id) && (
                    <div className="absolute top-4 right-4 w-6 h-6 rounded-full bg-violet-600 flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  )}
                </button>
              ))}
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setStep('upload')}
                className="flex-1 py-4 bg-slate-800 text-white rounded-full font-semibold"
              >
                Back
              </button>
              <button
                onClick={handleCreateOrder}
                disabled={selectedStyles.length === 0 || isLoading}
                className={`flex-1 py-4 rounded-full font-semibold transition-all ${
                  selectedStyles.length > 0 && !isLoading
                    ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                {isLoading ? 'Creating...' : 'Generate Headshots'}
              </button>
            </div>
          </div>
        )}

        {/* Processing Step */}
        {step === 'processing' && (
          <ProcessingView orderId={orderId!} onComplete={() => setStep('results')} />
        )}

        {/* Results Step */}
        {step === 'results' && orderId && (
          <ResultsView orderId={orderId} />
        )}
      </div>
    </div>
  )
}

// Processing View Component
function ProcessingView({ orderId, onComplete }: { orderId: string; onComplete: () => void }) {
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState('Starting...')

  // Poll for status
  useEffect(() => {
    const interval = setInterval(async () => {
      const res = await fetch(`/api/orders/${orderId}/status`)
      const data = await res.json()
      
      setProgress(data.progress)
      setStatus(data.stage)
      
      if (data.status === 'PREVIEW' || data.status === 'COMPLETED') {
        clearInterval(interval)
        onComplete()
      }
    }, 3000)

    return () => clearInterval(interval)
  }, [orderId, onComplete])

  return (
    <div className="text-center">
      <div className="w-32 h-32 mx-auto mb-8 relative">
        <div className="absolute inset-0 rounded-full bg-violet-600/20 animate-ping" />
        <div className="relative w-full h-full rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
          <Sparkles className="w-12 h-12 text-white" />
        </div>
      </div>

      <h1 className="text-3xl font-bold text-white mb-4">Creating Your Headshots</h1>
      <p className="text-slate-400 mb-8">{status}</p>

      <div className="bg-slate-800 rounded-full h-3 mb-4 overflow-hidden max-w-md mx-auto">
        <div
          className="h-full bg-gradient-to-r from-violet-600 to-indigo-600 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
      <span className="text-slate-500">{Math.round(progress)}% complete</span>
    </div>
  )
}

// Results View Component
function ResultsView({ orderId }: { orderId: string }) {
  const [headshots, setHeadshots] = useState<any[]>([])
  const [favorites, setFavorites] = useState<Set<string>>(new Set())

  useEffect(() => {
    fetch(`/api/orders/${orderId}`)
      .then(res => res.json())
      .then(data => setHeadshots(data.order.headshots))
  }, [orderId])

  const toggleFavorite = async (id: string) => {
    setFavorites(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

    await fetch(`/api/headshots/${id}/favorite`, { method: 'POST' })
  }

  return (
    <div>
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/10 border border-green-500/20 mb-6">
          <Check className="w-4 h-4 text-green-400" />
          <span className="text-green-300 text-sm">Your headshots are ready!</span>
        </div>
        <h1 className="text-4xl font-bold text-white mb-4">Your Professional Headshots</h1>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mb-12">
        {headshots.map((headshot) => (
          <div key={headshot.id} className="relative aspect-square rounded-2xl overflow-hidden group">
            <img
              src={headshot.url}
              alt={headshot.styleName}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="absolute bottom-4 left-4 right-4 flex justify-between opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => toggleFavorite(headshot.id)}
                className={`p-3 rounded-full ${
                  favorites.has(headshot.id) ? 'bg-red-500' : 'bg-white/20 backdrop-blur'
                }`}
              >
                ❤️
              </button>
              <a
                href={headshot.url}
                download
                className="p-3 rounded-full bg-white/20 backdrop-blur"
              >
                ⬇️
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Payment CTA */}
      <div className="bg-slate-800/50 rounded-3xl p-8 text-center border border-slate-700/50">
        <h2 className="text-2xl font-bold text-white mb-4">Love your headshots?</h2>
        <p className="text-slate-400 mb-6">Download all high-resolution images for just $59</p>
        <button className="px-8 py-4 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-full font-semibold text-lg">
          Download All ($59)
        </button>
      </div>
    </div>
  )
}