import { motion } from 'framer-motion'
import { MessageSquare, Brain, Database, Sparkles, ArrowRight, LucideIcon } from 'lucide-react'
import malachiLogo from '/malachi-logo.png'

const steps: { number: string; title: string; description: string; Icon: LucideIcon; NextIcon?: LucideIcon }[] = [
  {
    number: '01',
    title: 'Message',
    description: 'Send a message to Malachi on Discord or Telegram. Ask anything or use slash commands.',
    Icon: MessageSquare,
    NextIcon: Brain,
  },
  {
    number: '02',
    title: 'Process',
    description: 'Malachi sends your request to AiAssist API with your conversation context.',
    Icon: Brain,
    NextIcon: Database,
  },
  {
    number: '03',
    title: 'Remember',
    description: 'Conversations are stored locally in SQLite. Malachi learns and remembers you.',
    Icon: Database,
    NextIcon: Sparkles,
  },
  {
    number: '04',
    title: 'Respond',
    description: 'Get intelligent, context-aware responses that feel natural and helpful.',
    Icon: Sparkles,
  },
]

export function HowItWorksSection() {
  return (
    <section className="py-16 md:py-32 relative">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <img
            src={malachiLogo}
            alt="Malachi"
            className="w-28 h-28 md:w-40 md:h-40 mx-auto mb-6"
          />
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            How <span className="gradient-text">Malachi</span> works
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            From your message to an intelligent response in seconds.
          </p>
        </motion.div>

        <div className="max-w-4xl mx-auto">
          {steps.map((step, i) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="flex items-start gap-6 mb-12 last:mb-0"
            >
              <div className="flex-shrink-0 w-16 h-16 rounded-2xl glass flex items-center justify-center">
                <span className="text-2xl font-bold gradient-text">{step.number}</span>
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-semibold mb-2 text-foreground">{step.title}</h3>
                <p className="text-muted-foreground mb-3">{step.description}</p>
                <div className="glass rounded-lg px-4 py-2 inline-flex items-center gap-3">
                  <step.Icon className="w-6 h-6 text-primary" />
                  {step.NextIcon && (
                    <>
                      <ArrowRight className="w-4 h-4 text-muted-foreground" />
                      <step.NextIcon className="w-6 h-6 text-primary" />
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
