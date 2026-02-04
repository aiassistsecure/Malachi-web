import { motion, AnimatePresence } from 'framer-motion'
import { Mic, MicOff, Volume2 } from 'lucide-react'
import { useVoice } from '../context/VoiceProvider'

function GlowingOrb() {
  return (
    <div className="relative flex items-center justify-center">
      <motion.div
        className="absolute w-12 h-12 bg-green-500/30 rounded-full"
        animate={{
          scale: [1, 1.4, 1],
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <motion.div
        className="absolute w-8 h-8 bg-green-400/50 rounded-full"
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.5, 0.8, 0.5],
        }}
        transition={{
          duration: 1.2,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 0.2,
        }}
      />
      <motion.div
        className="w-4 h-4 bg-green-400 rounded-full shadow-lg shadow-green-500/50"
        animate={{
          scale: [1, 1.1, 1],
        }}
        transition={{
          duration: 0.8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
    </div>
  )
}

export function VoiceIndicator() {
  const { isListening, isAwake, isSpeaking, capturedText, toggleVoice, isSupported } = useVoice()

  if (!isSupported) return null

  return (
    <>
      <button
        onClick={toggleVoice}
        className={`fixed bottom-4 left-4 md:bottom-6 md:left-6 z-50 p-3 rounded-full transition-all shadow-lg ${
          isListening 
            ? isAwake 
              ? 'bg-green-600 text-white animate-pulse' 
              : 'bg-neutral-800 text-green-400 border border-green-600/50'
            : 'bg-neutral-900/90 text-neutral-400 border border-neutral-700 hover:text-white hover:border-neutral-500'
        }`}
        title={isListening ? 'Voice active - say "Hey WhiteGlove"' : 'Enable voice control'}
      >
        {isSpeaking ? (
          <Volume2 className="w-5 h-5 animate-pulse" />
        ) : isListening ? (
          <Mic className="w-5 h-5" />
        ) : (
          <MicOff className="w-5 h-5" />
        )}
      </button>

      <AnimatePresence>
        {isAwake && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="fixed bottom-20 left-4 md:bottom-24 md:left-6 z-50"
          >
            <div className="bg-green-900/90 backdrop-blur-sm border border-green-600/50 rounded-lg px-5 py-4 shadow-lg flex flex-col items-center gap-3">
              <GlowingOrb />
              <span className="text-green-300 text-sm font-medium">Listening...</span>
              <p className="text-green-400/70 text-xs">Say a command or "cancel"</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {capturedText && !isAwake && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="fixed bottom-20 left-4 md:bottom-24 md:left-6 z-50 max-w-xs"
          >
            <div className="bg-neutral-900/95 backdrop-blur-sm border border-green-600/30 rounded-lg px-4 py-3 shadow-lg">
              <p className="text-white text-sm italic">"{capturedText}"</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isListening && !isAwake && !capturedText && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed bottom-16 left-4 md:bottom-20 md:left-6 z-40"
          >
            <p className="text-xs text-neutral-500 bg-neutral-900/80 px-2 py-1 rounded">
              Say "Hey WhiteGlove"
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
