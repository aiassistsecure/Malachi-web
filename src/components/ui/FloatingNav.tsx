import { motion } from 'framer-motion'
import { cn } from '../../lib/utils'

export function FloatingNav() {
  return (
    <motion.nav
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="fixed top-4 left-1/2 -translate-x-1/2 z-50"
    >
      <div className="glass rounded-full px-6 py-3 flex items-center gap-6">
        <a href="#" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
            <span className="text-white font-bold text-sm">W</span>
          </div>
          <span className="font-semibold text-foreground">WhiteGlove</span>
        </a>
        
        <div className="hidden md:flex items-center gap-4 text-sm text-muted-foreground">
          <NavLink href="#features">Features</NavLink>
          <NavLink href="#how-it-works">How it works</NavLink>
          <NavLink href="#pricing">Pricing</NavLink>
        </div>
        
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          className="ml-2 px-4 py-1.5 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
        >
          Get Started
        </a>
      </div>
    </motion.nav>
  )
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      className={cn(
        'hover:text-foreground transition-colors',
        'relative after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5',
        'after:bg-primary after:transition-all hover:after:w-full'
      )}
    >
      {children}
    </a>
  )
}
