import { motion } from 'framer-motion'
import { useWhiteGlove } from '../../context/WhiteGloveProvider'
import { cn } from '../../lib/utils'
import { Blocks, Wrench, Sparkles, DollarSign, LayoutList, HelpCircle } from 'lucide-react'

const directory = [
  {
    category: 'Getting Started',
    items: [
      { id: 'deep-technical', title: 'Architecture', desc: 'BYOK control plane design', Icon: Blocks },
      { id: 'how-it-works', title: 'Integration Guide', desc: 'Step-by-step setup', Icon: Wrench, isSection: true },
      { id: 'features', title: 'Core Features', desc: 'What WhiteGlove does', Icon: Sparkles, isSection: true },
    ]
  },
  {
    category: 'Business',
    items: [
      { id: 'deep-pricing', title: 'Pricing Model', desc: 'BYOK = your costs', Icon: DollarSign },
      { id: 'pricing', title: 'Plans', desc: 'Choose your tier', Icon: LayoutList, isSection: true },
      { id: 'deep-faq', title: 'FAQ', desc: 'Common questions', Icon: HelpCircle },
    ]
  },
]

export function HeroSection() {
  const { sendCommand, dispatch } = useWhiteGlove()

  const handleClick = async (item: { id: string; isSection?: boolean }) => {
    if (item.isSection) {
      dispatch({ type: 'CLEAR_FOCUS' })
      setTimeout(() => {
        const element = document.getElementById(item.id)
        element?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 150)
    } else {
      dispatch({
        type: 'SET_MUTATIONS',
        mutations: { show: [item.id] },
        reasoning: `Showing ${item.id}`,
      })
      
      setTimeout(() => {
        const element = document.getElementById(item.id)
        element?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }, 700)
    }
  }

  return (
    <section id="hero" className="relative min-h-screen flex flex-col justify-center pt-16 pb-8 md:pt-20 md:pb-12">
      <div className="container mx-auto px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
          className="text-center mb-12 md:mb-16"
        >
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-6"
          >
            <span className="text-xs md:text-sm tracking-[0.3em] uppercase text-muted-foreground/60 font-medium">
              Agentic UX Framework
            </span>
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className={cn(
              'text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-bold tracking-tighter',
              'bg-gradient-to-b from-foreground via-foreground/90 to-foreground/50 bg-clip-text text-transparent'
            )}
          >
            WhiteGlove
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-4 md:mt-6 text-base md:text-lg text-muted-foreground/80 max-w-md mx-auto"
          >
            AI-powered websites that adapt to human intent
          </motion.p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="max-w-4xl mx-auto"
        >
          <div className="grid md:grid-cols-2 gap-6 md:gap-8">
            {directory.map((section, sectionIndex) => (
              <motion.div
                key={section.category}
                initial={{ opacity: 0, x: sectionIndex === 0 ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + sectionIndex * 0.1 }}
              >
                <div className="mb-4">
                  <h2 className="text-xs tracking-[0.2em] uppercase text-muted-foreground/50 font-medium">
                    {section.category}
                  </h2>
                  <div className="h-px bg-gradient-to-r from-border to-transparent mt-2" />
                </div>
                
                <div className="space-y-2">
                  {section.items.map((item, i) => (
                    <motion.button
                      key={item.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.8 + sectionIndex * 0.1 + i * 0.05 }}
                      onClick={() => handleClick(item)}
                      className={cn(
                        'w-full group flex items-center gap-4 p-4 rounded-xl',
                        'bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.05] hover:border-white/[0.1]',
                        'transition-all duration-300 text-left'
                      )}
                    >
                      <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-primary/20 transition-colors duration-300">
                        <item.Icon className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium text-foreground group-hover:text-primary transition-colors">
                            {item.title}
                          </h3>
                          <svg 
                            className="w-4 h-4 text-muted-foreground/30 group-hover:text-primary group-hover:translate-x-1 transition-all" 
                            fill="none" 
                            viewBox="0 0 24 24" 
                            stroke="currentColor"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                        <p className="text-sm text-muted-foreground/60 truncate">
                          {item.desc}
                        </p>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="mt-12 md:mt-16 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <a
            href="https://github.com"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-sm font-medium transition-all"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
            </svg>
            Open Source
          </a>
          <a
            href="https://aiassist.net"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full adaptive-cta text-white text-sm font-medium"
          >
            Get API Key
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </a>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4 }}
          className="mt-8 text-center text-xs text-muted-foreground/40"
        >
          Powered by AiAS BYOK Control Plane
        </motion.p>
      </div>
    </section>
  )
}
