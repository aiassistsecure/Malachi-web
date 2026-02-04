import { motion, AnimatePresence } from 'framer-motion'
import { useWhiteGlove } from '../../context/WhiteGloveProvider'
import { ReactNode, useEffect } from 'react'

interface DeepSectionProps {
  id: string
  children: ReactNode
  className?: string
}

export function DeepSection({ id, children, className = '' }: DeepSectionProps) {
  const { state, dispatch } = useWhiteGlove()
  
  const isExplicitlyHidden = state.mutations.hide?.includes(id) ?? false
  const isExplicitlyShown = state.mutations.show?.includes(id) ?? false
  
  const isVisible = isExplicitlyShown && !isExplicitlyHidden

  useEffect(() => {
    if (isVisible && window.location.hash === `#${id}`) {
      setTimeout(() => {
        const element = document.getElementById(id)
        element?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }, 700)
    }
  }, [isVisible, id])

  const handleClose = () => {
    dispatch({ 
      type: 'SET_MUTATIONS', 
      mutations: { show: state.mutations.show?.filter(s => s !== id) || [] },
      focusSection: null 
    })
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.section
          id={id}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          className={`overflow-hidden relative ${className}`}
        >
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 md:top-6 md:right-6 z-20 glass rounded-full p-2 hover:bg-white/20 transition-colors"
            aria-label="Close section"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <div className="py-12 md:py-16">
            {children}
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  )
}

export function DeepSectionTrigger({ 
  sectionId, 
  children 
}: { 
  sectionId: string
  children: ReactNode 
}) {
  const { sendCommand } = useWhiteGlove()
  
  return (
    <button
      onClick={() => sendCommand(`show me more about ${sectionId}`)}
      className="text-primary hover:underline text-sm"
    >
      {children}
    </button>
  )
}
