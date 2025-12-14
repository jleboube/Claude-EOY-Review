'use client'

import { Sparkles } from 'lucide-react'

export function Header() {
  return (
    <header className="py-6 px-4">
      <div className="container mx-auto max-w-4xl">
        <div className="flex items-center justify-center gap-3">
          <Sparkles className="w-8 h-8 text-claude-orange" />
          <h1 className="text-2xl font-bold">
            <span className="gradient-text">ClaudeTokenShare</span>
          </h1>
        </div>
        <p className="text-center text-gray-600 mt-2">
          Share your 2025 Claude usage with the world!
        </p>
      </div>
    </header>
  )
}
