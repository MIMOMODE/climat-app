import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Flow AI - Workplace Assistant',
  description: 'AI-powered workplace assistant for productivity and scheduling',
}

export default function Layout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
