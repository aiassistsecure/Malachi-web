import { motion, AnimatePresence } from 'framer-motion'
import { useWhiteGlove } from '../context/WhiteGloveProvider'
import { X, Lightbulb } from 'lucide-react'

export function ExitIntentModal() {
  const { state, dispatch } = useWhiteGlove()
  
  const isVisible = state.mutations.show?.includes('exit-offer') ?? false
  
  const handleClose = () => {
    dispatch({
      type: 'SET_MUTATIONS',
      mutations: { 
        show: state.mutations.show?.filter(s => s !== 'exit-offer') || [],
        css: { '--exit-intent-active': '0' }
      },
      focusSection: null,
    })
  }
  
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
        >
          <motion.div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={handleClose}
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative glass rounded-2xl p-6 md:p-8 max-w-md w-full border-primary/30 glow"
          >
            <button
              onClick={handleClose}
              className="absolute top-3 right-3 p-2 rounded-full hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
                className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/20 flex items-center justify-center"
              >
                <Lightbulb className="w-8 h-8 text-primary" />
              </motion.div>
              
              <h3 className="text-xl md:text-2xl font-bold mb-3">
                Hey, did you forget something?
              </h3>
              
              <p className="text-muted-foreground mb-6 text-sm md:text-base leading-relaxed">
                <span className="text-foreground font-medium">AiAS</span> — One platform to orchestrate every AI in your stack. 
                Bring your own keys, control your costs, ship faster.
              </p>
              
              <div className="space-y-3">
                <a
                  href="https://aiassist.net/pricing"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full py-3 rounded-xl adaptive-cta text-white font-medium pulse-urgent"
                  style={{ '--cta-hue': '142' } as React.CSSProperties}
                >
                  Start for $4.99/mo →
                </a>
                
                <button
                  onClick={handleClose}
                  className="block w-full py-3 rounded-xl glass glass-hover text-sm text-muted-foreground"
                >
                  I'll be back
                </button>
              </div>
              
              <p className="text-xs text-muted-foreground/50 mt-4">
                WhiteGlove exit-intent • Powered by AiAS
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
