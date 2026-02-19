import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'LAUNCHY - Web3 Marketplace',
  description: 'Web3 marketplace with NFT integration and smart contracts',
}

export default function Layout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
