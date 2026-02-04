import { motion } from 'framer-motion'
import { cn } from '../../lib/utils'
import { MessageCircle, Brain, Image, Globe, Database, Shield, LucideIcon } from 'lucide-react'
import malachiLogo from '/malachi-logo.png'

const features: { Icon: LucideIcon; title: string; description: string }[] = [
  {
    Icon: MessageCircle,
    title: 'Multi-Platform Chat',
    description: 'Works seamlessly on Discord and Telegram. Same bot, same memory, any platform.',
  },
  {
    Icon: Brain,
    title: 'Persistent Memory',
    description: 'Remembers your conversations across sessions. Pick up right where you left off.',
  },
  {
    Icon: Image,
    title: 'Image Generation',
    description: 'Create stunning AI images with /imagine. Powered by Pollinations.ai, no API key needed.',
  },
  {
    Icon: Globe,
    title: 'Website Analysis',
    description: 'Review any website with /review and /deepsearch for competitive intelligence.',
  },
  {
    Icon: Database,
    title: 'Local SQLite Storage',
    description: 'Your data stays on your server. No cloud dependencies, full privacy control.',
  },
  {
    Icon: Shield,
    title: 'BYOK Security',
    description: 'Bring your own AiAssist API key. Your conversations, your control.',
  },
]

export function FeaturesSection() {
  return (
    <section className="py-16 md:py-32 relative">
      <div className="container mx-auto px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10 md:mb-16"
        >
          <img
            src={malachiLogo}
            alt="Malachi"
            className="w-28 h-28 md:w-40 md:h-40 mx-auto mb-6"
          />
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold mb-3 md:mb-4">
            Everything you need for <span className="gradient-text">your AI assistant</span>
          </h2>
          <p className="text-base md:text-xl text-muted-foreground max-w-2xl mx-auto px-2">
            Malachi handles the complexity so you can focus on conversations.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <FeatureCard {...feature} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function FeatureCard({ Icon, title, description }: { Icon: LucideIcon; title: string; description: string }) {
  return (
    <div className={cn(
      'glass rounded-xl md:rounded-2xl p-4 md:p-6 h-full',
      'hover:bg-white/10 hover:border-white/20 transition-all duration-300',
      'group cursor-default'
    )}>
      <div className="w-12 h-12 md:w-14 md:h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-3 md:mb-4 group-hover:bg-primary/20 group-hover:scale-110 transition-all">
        <Icon className="w-6 h-6 md:w-7 md:h-7 text-primary" />
      </div>
      <h3 className="text-lg md:text-xl font-semibold mb-1.5 md:mb-2 text-foreground">{title}</h3>
      <p className="text-sm md:text-base text-muted-foreground">{description}</p>
    </div>
  )
}
