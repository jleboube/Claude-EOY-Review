'use client'

import { Loader2 } from 'lucide-react'

interface LoadingSpinnerProps {
  message?: string
}

export function LoadingSpinner({ message = 'Loading...' }: LoadingSpinnerProps) {
  return (
    <div className="text-center py-20">
      <div className="relative inline-block">
        {/* Outer glow */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-claude-orange to-yellow-500 blur-xl opacity-30 animate-pulse-slow" />

        {/* Spinner container */}
        <div className="relative glass rounded-full p-8">
          <Loader2 className="w-16 h-16 text-claude-orange animate-spin" />
        </div>
      </div>

      <p className="mt-6 text-xl text-gray-600 animate-pulse">{message}</p>

      <div className="mt-4 flex justify-center gap-1">
        <span className="w-2 h-2 bg-claude-orange rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
        <span className="w-2 h-2 bg-claude-orange rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
        <span className="w-2 h-2 bg-claude-orange rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
    </div>
  )
}
