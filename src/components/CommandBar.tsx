import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useWhiteGlove } from '../context/WhiteGloveProvider'
import { cn } from '../lib/utils'

const placeholderCommands = [
  'Show me pricing',
  "I'm a developer",
  'What makes you different?',
  'How does it work?',
]

const quickActions = [
  { label: '💰 Pricing', command: 'Show me pricing' },
  { label: '👩‍💻 Developer', command: "I'm a developer" },
  { label: '❓ How it works', command: 'How does it work?' },
]

export function CommandBar() {
  const { state, sendCommand } = useWhiteGlove()
  const [input, setInput] = useState('')
  const [placeholderIndex, setPlaceholderIndex] = useState(0)
  const [showNudge, setShowNudge] = useState(false)
  const [hasInteracted, setHasInteracted] = useState(false)

  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIndex((i) => (i + 1) % placeholderCommands.length)
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (!hasInteracted && state.pageState.timeOnPage > 10000) {
      setShowNudge(true)
      const timeout = setTimeout(() => setShowNudge(false), 5000)
      return () => clearTimeout(timeout)
    }
  }, [state.pageState.timeOnPage, hasInteracted])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return
    
    setHasInteracted(true)
    await sendCommand(input)
    setInput('')
  }

  const handleQuickAction = async (command: string) => {
    setHasInteracted(true)
    setInput(command)
    await sendCommand(command)
    setInput('')
  }

  return (
    <div className="fixed bottom-4 md:bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-xl px-3 md:px-4">
      <AnimatePresence>
        {showNudge && !hasInteracted && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute -top-14 md:-top-16 left-1/2 -translate-x-1/2 glass rounded-lg px-3 md:px-4 py-2 text-xs md:text-sm text-muted-foreground whitespace-nowrap"
          >
            💡 Ask below →
          </motion.div>
        )}
      </AnimatePresence>

      {!hasInteracted && state.interactionCount < 3 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex justify-center gap-1.5 md:gap-2 mb-2 md:mb-3 overflow-x-auto pb-1"
        >
          {quickActions.map((action) => (
            <button
              key={action.command}
              onClick={() => handleQuickAction(action.command)}
              className={cn(
                'px-2 md:px-3 py-1 md:py-1.5 rounded-full text-[10px] md:text-xs font-medium whitespace-nowrap',
                'glass glass-hover cursor-pointer',
                'text-muted-foreground hover:text-foreground'
              )}
            >
              {action.label}
            </button>
          ))}
        </motion.div>
      )}

      <form onSubmit={handleSubmit}>
        <div className={cn(
          'glass rounded-xl md:rounded-2xl p-1 glow-sm',
          state.isLoading && 'animate-pulse'
        )}>
          <div className="relative flex items-center">
            <span className="absolute left-3 md:left-4 text-muted-foreground text-sm md:text-base">🔍</span>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Try: "${placeholderCommands[placeholderIndex]}"`}
              className={cn(
                'w-full bg-transparent pl-9 md:pl-12 pr-14 md:pr-16 py-2.5 md:py-3 text-sm md:text-base text-foreground placeholder:text-muted-foreground/50',
                'outline-none rounded-xl md:rounded-2xl'
              )}
              disabled={state.isLoading}
            />
            <button
              type="submit"
              disabled={state.isLoading || !input.trim()}
              className="absolute right-1.5 md:right-2 px-3 md:px-4 py-1 md:py-1.5 rounded-lg md:rounded-xl bg-primary text-primary-foreground text-xs md:text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {state.isLoading ? '...' : 'Go'}
            </button>
          </div>
        </div>
      </form>

      <p className="text-center text-[10px] md:text-xs text-muted-foreground/50 mt-1.5 md:mt-2">
        Powered by AiAS
      </p>
    </div>
  )
}
