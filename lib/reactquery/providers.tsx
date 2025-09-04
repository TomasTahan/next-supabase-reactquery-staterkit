// app/providers.tsx
'use client'

import { QueryClientProvider } from '@tanstack/react-query'
import { getQueryClient } from './get-query-client'
import { QueryErrorBoundary } from './error-boundary'
import * as React from 'react'

export default function Providers({ children }: { children: React.ReactNode }) {
  // No uses useState aquí (ver guía): evita perder el cliente si Suspense
  const queryClient = getQueryClient()

  return (
    <QueryClientProvider client={queryClient}>
      <QueryErrorBoundary>
        {children}
      </QueryErrorBoundary>
    </QueryClientProvider>
  )
}
