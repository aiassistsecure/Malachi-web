import { motion } from 'framer-motion'
import { cn } from '../../lib/utils'

const plans = [
  {
    name: 'Individual',
    price: '$4.99',
    period: '/seat/mo',
    description: 'Perfect for solo creators and freelancers',
    tag: 'Phase 1 Pricing',
    features: [
      'Unlimited workspaces',
      'Multi-provider AI (Groq, OpenAI, Anthropic, Mistral, Gemini)',
      'Bring Your Own API Keys (BYOK)',
      'AI Code Generator',
      'Pre-built AI templates',
    ],
    cta: 'Get Started',
    href: 'https://aiassist.net/pricing',
  },
  {
    name: 'Small Team',
    price: '$9.99',
    period: '/seat/mo',
    description: 'Best value for growing teams (2-10 seats)',
    tag: 'Best Value',
    featured: true,
    features: [
      'Everything in Individual',
      'Global AI Directives Manager',
      'Human-in-the-loop takeover rules',
      'Policy snapshots & audit trail',
      'Team-wide template sharing',
    ],
    cta: 'Get Started',
    href: 'https://aiassist.net/pricing',
  },
  {
    name: 'Team',
    price: '$7.99',
    period: '/seat/mo',
    description: 'Enterprise-ready with volume pricing (11-50 seats)',
    tag: 'Scale Up',
    features: [
      'Everything in Small Team',
      'Volume discounts',
      'Priority support',
      'Compliance-ready AI versioning',
      'Advanced analytics & audit logs',
    ],
    cta: 'Get Started',
    href: 'https://aiassist.net/pricing',
  },
]

export function PricingSection() {
  return (
    <section className="py-16 md:py-24 relative">
      <div className="container mx-auto px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10 md:mb-14"
        >
          <img
            src="/aias-logo.png"
            alt="AiAssist Secure"
            className="w-28 h-28 md:w-40 md:h-40 mx-auto mb-6"
          />
          <div className="inline-block mb-4 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
            Phase 1 Early Adopter Pricing — Lock in forever
          </div>
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold mb-3 md:mb-4">
            One Platform. <span className="gradient-text">Unlimited Power.</span>
          </h2>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
            Every seat gets full access to every feature. No tier-gating, no upsells.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 max-w-5xl mx-auto">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <div className={cn(
                'glass rounded-xl md:rounded-2xl p-5 md:p-6 h-full relative',
                plan.featured && 'border-primary/50 glow'
              )}>
                {plan.tag && (
                  <div className={cn(
                    'absolute top-3 right-3 md:top-4 md:right-4 px-2 py-0.5 rounded-full text-[10px] md:text-xs font-medium',
                    plan.featured ? 'bg-primary text-primary-foreground' : 'bg-white/10 text-muted-foreground'
                  )}>
                    {plan.tag}
                  </div>
                )}
                <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{plan.name}</div>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-3xl md:text-4xl font-bold">{plan.price}</span>
                  <span className="text-sm text-muted-foreground">{plan.period}</span>
                </div>
                <p className="text-xs md:text-sm text-muted-foreground mb-4 md:mb-5">
                  {plan.description}
                </p>
                <ul className="space-y-2 mb-5 md:mb-6">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-xs md:text-sm text-muted-foreground">
                      <span className="text-green-400 mt-0.5">✓</span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <a
                  href={plan.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    'block text-center py-2.5 md:py-3 rounded-lg md:rounded-xl text-sm font-medium',
                    plan.featured
                      ? 'adaptive-cta text-white'
                      : 'glass glass-hover'
                  )}
                >
                  {plan.cta}
                </a>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center text-xs text-muted-foreground/60 mt-6 md:mt-8"
        >
          Phase 2 pricing increases 40% — lock in current rates forever
        </motion.p>
      </div>
    </section>
  )
}
