'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ThemeToggle } from '@/components/theme-toggle'
import { ArrowRight, Leaf, Zap, Apple, Hotel, Heart, Briefcase, Rocket } from 'lucide-react'

const projects = [
  {
    id: 'carbonly',
    title: 'Carbonly',
    description: 'Track and reduce your carbon footprint with real-time analytics and eco-friendly recommendations',
    icon: Leaf,
    gradient: 'from-green-500/20 to-emerald-500/20',
    borderColor: 'border-green-500/30',
    textColor: 'text-green-600 dark:text-green-400',
    features: ['Carbon tracking', 'Offset calculator', 'Goal setting', 'Leaderboard'],
  },
  {
    id: 'flow-ai',
    title: 'Flow AI',
    description: 'Your intelligent workplace assistant powered by AI for productivity, scheduling, and insights',
    icon: Zap,
    gradient: 'from-blue-500/20 to-cyan-500/20',
    borderColor: 'border-blue-500/30',
    textColor: 'text-blue-600 dark:text-blue-400',
    features: ['AI chat', 'Task management', 'Meeting scheduling', 'Productivity analytics'],
  },
  {
    id: 'verifood',
    title: 'VeriFood',
    description: 'Verify food products with transparency, safety ratings, and ingredient verification',
    icon: Apple,
    gradient: 'from-orange-500/20 to-red-500/20',
    borderColor: 'border-orange-500/30',
    textColor: 'text-orange-600 dark:text-orange-400',
    features: ['Barcode scanning', 'Safety ratings', 'Allergen alerts', 'Supply chain tracking'],
  },
  {
    id: 'stayai',
    title: 'StayAI',
    description: 'AI-powered hospitality platform for guests with smart concierge and local recommendations',
    icon: Hotel,
    gradient: 'from-purple-500/20 to-pink-500/20',
    borderColor: 'border-purple-500/30',
    textColor: 'text-purple-600 dark:text-purple-400',
    features: ['Concierge chat', 'Room service', 'Local recommendations', 'Booking management'],
  },
  {
    id: 'life',
    title: 'LIFE',
    description: 'Comprehensive health & wellness platform for tracking vitals, fitness, and mental wellbeing',
    icon: Heart,
    gradient: 'from-red-500/20 to-pink-500/20',
    borderColor: 'border-red-500/30',
    textColor: 'text-red-600 dark:text-red-400',
    features: ['Health metrics', 'Meal planning', 'Workouts', 'Mental health tracking'],
  },
  {
    id: 'skillup',
    title: 'SkillUP',
    description: 'Career development platform with learning paths, skill assessments, and mentor matching',
    icon: Briefcase,
    gradient: 'from-indigo-500/20 to-blue-500/20',
    borderColor: 'border-indigo-500/30',
    textColor: 'text-indigo-600 dark:text-indigo-400',
    features: ['Course library', 'Skill assessment', 'Learning paths', 'Mentor matching'],
  },
  {
    id: 'launchy',
    title: 'LAUNCHY',
    description: 'Web3 marketplace connecting buyers and sellers with NFT integration and smart contracts',
    icon: Rocket,
    gradient: 'from-yellow-500/20 to-orange-500/20',
    borderColor: 'border-yellow-500/30',
    textColor: 'text-yellow-600 dark:text-yellow-400',
    features: ['Product listing', 'NFT integration', 'Smart contracts', 'Dispute resolution'],
  },
]

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-slate-200/50 dark:border-slate-800/50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">7P</span>
            </div>
            <span className="font-bold text-lg text-slate-900 dark:text-white">Seven Platforms</span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="outline" size="sm" asChild>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-slate-900 dark:text-white mb-6">
          Seven <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">Innovative</span> Platforms
        </h1>
        <p className="text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto mb-12">
          Explore cutting-edge solutions across sustainability, productivity, healthcare, education, and Web3. Each platform reimagines an industry.
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
            Explore All
          </Button>
          <Button size="lg" variant="outline">
            Learn More
          </Button>
        </div>
      </section>

      {/* Projects Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => {
            const Icon = project.icon
            return (
              <Link key={project.id} href={`/${project.id}`} className="group">
                <Card className={`h-full border-2 ${project.borderColor} bg-white/50 dark:bg-slate-800/50 backdrop-blur hover:shadow-xl transition-all duration-300 overflow-hidden`}>
                  {/* Background gradient */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${project.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
                  
                  <CardHeader className="relative">
                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${project.gradient} flex items-center justify-center mb-4`}>
                      <Icon className={`w-6 h-6 ${project.textColor}`} />
                    </div>
                    <CardTitle className="text-2xl">{project.title}</CardTitle>
                    <CardDescription className="text-base">{project.description}</CardDescription>
                  </CardHeader>

                  <CardContent className="relative space-y-4">
                    <div className="flex flex-wrap gap-2">
                      {project.features.map((feature, i) => (
                        <span key={i} className="px-3 py-1 bg-slate-100 dark:bg-slate-700 rounded-full text-xs font-medium text-slate-700 dark:text-slate-300">
                          {feature}
                        </span>
                      ))}
                    </div>
                    
                    <Button asChild className="w-full group/btn">
                      <span className="flex items-center justify-between">
                        Visit Platform
                        <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
                      </span>
                    </Button>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Stats Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-slate-200 dark:border-slate-800">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-3xl font-bold text-slate-900 dark:text-white">7</div>
            <p className="text-slate-600 dark:text-slate-400">Platforms</p>
          </div>
          <div>
            <div className="text-3xl font-bold text-slate-900 dark:text-white">50+</div>
            <p className="text-slate-600 dark:text-slate-400">Features</p>
          </div>
          <div>
            <div className="text-3xl font-bold text-slate-900 dark:text-white">100%</div>
            <p className="text-slate-600 dark:text-slate-400">Interactive</p>
          </div>
          <div>
            <div className="text-3xl font-bold text-slate-900 dark:text-white">∞</div>
            <p className="text-slate-600 dark:text-slate-400">Possibilities</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center text-slate-600 dark:text-slate-400">
          <p>Built with Next.js, React, and Tailwind CSS. All platforms are interactive and fully functional.</p>
        </div>
      </footer>
    </main>
  )
}
