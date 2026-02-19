import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'StayAI - Hospitality Assistant',
  description: 'AI-powered hospitality platform with smart concierge',
}

export default function Layout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
