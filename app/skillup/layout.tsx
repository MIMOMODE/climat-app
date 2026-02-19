import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'SkillUP - Career Development',
  description: 'Career development platform with learning paths and mentorship',
}

export default function Layout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
