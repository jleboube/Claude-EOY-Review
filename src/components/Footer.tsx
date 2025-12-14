'use client'

import { Heart, Github } from 'lucide-react'

export function Footer() {
  return (
    <footer className="py-6 px-4 border-t border-gray-200">
      <div className="container mx-auto max-w-4xl text-center text-gray-600 text-sm">
        <p className="flex items-center justify-center gap-1">
          Made with <Heart className="w-4 h-4 text-red-500 fill-red-500" /> for the Claude community
        </p>
        <p className="mt-2">
          Your API keys are never stored and are only used for this session.
        </p>
        <div className="mt-4 flex items-center justify-center gap-4">
          <span>© Joe LeBoube 2025</span>
          <span>•</span>
          <a
            href="https://anthropic.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-claude-orange hover:underline"
          >
            Anthropic
          </a>
          <span>•</span>
          <a
            href="https://x.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-x-black hover:underline"
          >
            X (Twitter)
          </a>
        </div>
      </div>
    </footer>
  )
}
