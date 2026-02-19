import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'LIFE - Health & Wellness',
  description: 'Comprehensive health and wellness tracking platform',
}

export default function Layout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
