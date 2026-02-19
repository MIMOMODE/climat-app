import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Carbonly - Carbon Footprint Tracker',
  description: 'Track and reduce your carbon footprint with real-time analytics',
}

export default function Layout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
