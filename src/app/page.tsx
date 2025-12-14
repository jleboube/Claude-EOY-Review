'use client'

import { Suspense } from 'react'
import { HomeContent } from '@/components/HomeContent'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-claude-cream via-white to-orange-50">
      <Header />
      <div className="flex-1 container mx-auto px-4 py-8 max-w-4xl">
        <Suspense fallback={<LoadingSpinner message="Loading..." />}>
          <HomeContent />
        </Suspense>
      </div>
      <Footer />
    </div>
  )
}
