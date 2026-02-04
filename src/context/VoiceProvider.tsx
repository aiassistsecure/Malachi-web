import { createContext, useContext, useState, useEffect, useRef, useCallback, ReactNode } from 'react'

interface VoiceState {
  isListening: boolean
  isAwake: boolean
  isSpeaking: boolean
  transcript: string
  capturedText: string
  error: string | null
  isSupported: boolean
}

interface VoiceContextValue extends VoiceState {
  startListening: () => void
  stopListening: () => void
  speak: (text: string) => Promise<void>
  toggleVoice: () => void
}

const VoiceContext = createContext<VoiceContextValue | null>(null)

const WAKE_PHRASES = ['hey whiteglove', 'hey white glove', 'okay whiteglove', 'ok whiteglove']
const SILENCE_TIMEOUT = 1500
const MAX_LISTEN_TIMEOUT = 60000

interface VoiceProviderProps {
  children: ReactNode
  onCommand?: (command: string, speak: (text: string) => Promise<void>) => void
}

export function VoiceProvider({ children, onCommand }: VoiceProviderProps) {
  const [state, setState] = useState<VoiceState>({
    isListening: false,
    isAwake: false,
    isSpeaking: false,
    transcript: '',
    capturedText: '',
    error: null,
    isSupported: typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window),
  })

  const recognitionRef = useRef<any>(null)
  const awakeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const maxTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const commandBufferRef = useRef<string>('')
  const lastFinalTextRef = useRef<string>('')
  const isListeningRef = useRef(false)

  const speakFn = useCallback(async (text: string): Promise<void> => {
    return new Promise((resolve) => {
      if (!('speechSynthesis' in window)) {
        console.warn('[Voice] TTS not supported')
        resolve()
        return
      }

      window.speechSynthesis.cancel()
      
      setState(prev => ({ ...prev, isSpeaking: true }))

      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = 1.0
      utterance.pitch = 1.0
      utterance.volume = 0.8

      const voices = window.speechSynthesis.getVoices()
      const preferredVoice = voices.find(v => 
        v.name.includes('Google') || v.name.includes('Samantha') || v.name.includes('Karen')
      )
      if (preferredVoice) utterance.voice = preferredVoice

      utterance.onend = () => {
        setState(prev => ({ ...prev, isSpeaking: false }))
        resolve()
      }

      utterance.onerror = () => {
        setState(prev => ({ ...prev, isSpeaking: false }))
        resolve()
      }

      window.speechSynthesis.speak(utterance)
    })
  }, [])

  const initRecognition = useCallback(() => {
    if (!state.isSupported) return null

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    const recognition = new SpeechRecognition()

    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'

    recognition.onresult = (event: any) => {
      let interimTranscript = ''
      let finalTranscript = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript.toLowerCase().trim()
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' '
        } else {
          interimTranscript += transcript
        }
      }
      
      finalTranscript = finalTranscript.trim()
      if (finalTranscript && finalTranscript !== lastFinalTextRef.current) {
        lastFinalTextRef.current = finalTranscript
      } else {
        finalTranscript = ''
      }

      const currentTranscript = (finalTranscript + interimTranscript).toLowerCase()
      
      setState(prev => {
        if (!prev.isAwake) {
          let matchedPhrase: string | null = null
          for (const phrase of WAKE_PHRASES) {
            if (currentTranscript.includes(phrase)) {
              matchedPhrase = phrase
              break
            }
          }
          
          if (matchedPhrase) {
            console.log('[Voice] Wake phrase detected!')
            
            const afterWake = currentTranscript.split(matchedPhrase).slice(1).join('').trim()
            
            if (afterWake.length > 8 && finalTranscript && onCommand) {
              console.log('[Voice] Immediate command after wake:', afterWake)
              playWakeSound()
              onCommand(afterWake, speakFn)
              return { ...prev, isAwake: false, transcript: '' }
            }
            
            if (awakeTimeoutRef.current) clearTimeout(awakeTimeoutRef.current)
            if (maxTimeoutRef.current) clearTimeout(maxTimeoutRef.current)
            
            maxTimeoutRef.current = setTimeout(() => {
              console.log('[Voice] Max listen timeout - closing')
              speakFn("I didn't catch that. Say Hey WhiteGlove to try again.")
              commandBufferRef.current = ''
              setState(p => ({ ...p, isAwake: false, transcript: '' }))
            }, MAX_LISTEN_TIMEOUT)

            playWakeSound()
            commandBufferRef.current = ''
            lastFinalTextRef.current = ''

            return { ...prev, isAwake: true, transcript: '', capturedText: '' }
          }
          return prev
        } else {
          if (finalTranscript.trim()) {
            commandBufferRef.current += ' ' + finalTranscript.trim()
          }
          
          const currentCommand = commandBufferRef.current.trim()
          
          const isStopCommand = ['stop', 'cancel', 'nevermind', 'never mind'].some(
            s => currentCommand.toLowerCase().includes(s)
          )
          
          if (isStopCommand) {
            if (awakeTimeoutRef.current) clearTimeout(awakeTimeoutRef.current)
            if (maxTimeoutRef.current) clearTimeout(maxTimeoutRef.current)
            commandBufferRef.current = ''
            return { ...prev, isAwake: false, transcript: '' }
          }

          if (awakeTimeoutRef.current) clearTimeout(awakeTimeoutRef.current)
          awakeTimeoutRef.current = setTimeout(() => {
            if (maxTimeoutRef.current) clearTimeout(maxTimeoutRef.current)
            const finalCommand = commandBufferRef.current.trim()
            if (finalCommand.length > 3 && onCommand) {
              console.log('[Voice] Sending accumulated command:', finalCommand)
              setState(p => ({ ...p, capturedText: finalCommand, isAwake: false, transcript: '' }))
              onCommand(finalCommand, speakFn)
            } else {
              setState(p => ({ ...p, isAwake: false, transcript: '', capturedText: '' }))
            }
            commandBufferRef.current = ''
          }, SILENCE_TIMEOUT)

          return { ...prev, transcript: '' }
        }
      })
    }

    recognition.onerror = (event: any) => {
      console.error('[Voice] Recognition error:', event.error)
      if (event.error !== 'no-speech' && event.error !== 'aborted') {
        setState(prev => ({ ...prev, error: event.error }))
      }
    }

    recognition.onend = () => {
      if (isListeningRef.current) {
        try {
          recognition.start()
        } catch (e) {
          console.log('[Voice] Restarting recognition...')
        }
      }
    }

    return recognition
  }, [state.isSupported, onCommand, speakFn])

  const playWakeSound = () => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()
    
    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)
    
    oscillator.frequency.setValueAtTime(880, audioContext.currentTime)
    oscillator.frequency.setValueAtTime(1100, audioContext.currentTime + 0.1)
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2)
    
    oscillator.start(audioContext.currentTime)
    oscillator.stop(audioContext.currentTime + 0.2)
  }

  const startListening = useCallback(() => {
    if (!state.isSupported) {
      setState(prev => ({ ...prev, error: 'Speech recognition not supported' }))
      return
    }

    if (!recognitionRef.current) {
      recognitionRef.current = initRecognition()
    }

    try {
      recognitionRef.current?.start()
      isListeningRef.current = true
      setState(prev => ({ ...prev, isListening: true, error: null }))
      console.log('[Voice] Started listening for wake word')
    } catch (e) {
      console.error('[Voice] Failed to start:', e)
    }
  }, [state.isSupported, initRecognition])

  const stopListening = useCallback(() => {
    isListeningRef.current = false
    recognitionRef.current?.stop()
    setState(prev => ({ ...prev, isListening: false, isAwake: false, transcript: '' }))
    if (awakeTimeoutRef.current) clearTimeout(awakeTimeoutRef.current)
    console.log('[Voice] Stopped listening')
  }, [])

  const toggleVoice = useCallback(() => {
    if (state.isListening) {
      stopListening()
    } else {
      startListening()
    }
  }, [state.isListening, startListening, stopListening])


  useEffect(() => {
    if (state.capturedText) {
      const timer = setTimeout(() => {
        setState(prev => ({ ...prev, capturedText: '' }))
      }, 4000)
      return () => clearTimeout(timer)
    }
  }, [state.capturedText])

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop()
      if (awakeTimeoutRef.current) clearTimeout(awakeTimeoutRef.current)
    }
  }, [])

  return (
    <VoiceContext.Provider value={{ ...state, startListening, stopListening, speak: speakFn, toggleVoice }}>
      {children}
    </VoiceContext.Provider>
  )
}

export function useVoice() {
  const context = useContext(VoiceContext)
  if (!context) {
    throw new Error('useVoice must be used within VoiceProvider')
  }
  return context
}
