import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'VeriFood - Food Verification',
  description: 'Verify food products with transparency and safety ratings',
}

export default function Layout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
