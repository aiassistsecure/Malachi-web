import { motion } from 'framer-motion'
import { useWhiteGlove } from '../../context/WhiteGloveProvider'
import { ReactNode } from 'react'
import { cn } from '../../lib/utils'

interface AdaptiveSectionProps {
  id: string
  children: ReactNode
  className?: string
}

export function AdaptiveSection({ id, children, className }: AdaptiveSectionProps) {
  const { state, dispatch } = useWhiteGlove()
  const hasFocus = state.focusedSection !== null
  const isFocused = state.focusedSection === id
  const shouldDim = hasFocus && !isFocused

  return (
    <motion.div
      id={id}
      animate={{
        opacity: shouldDim ? 0.3 : 1,
        scale: shouldDim ? 0.98 : 1,
        filter: shouldDim ? 'blur(2px)' : 'blur(0px)',
      }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className={cn('relative transition-all', className)}
      onClick={() => {
        if (shouldDim) {
          dispatch({ type: 'CLEAR_FOCUS' })
        }
      }}
    >
      {shouldDim && (
        <div 
          className="absolute inset-0 z-10 cursor-pointer"
          onClick={() => dispatch({ type: 'CLEAR_FOCUS' })}
        />
      )}
      {children}
    </motion.div>
  )
}
