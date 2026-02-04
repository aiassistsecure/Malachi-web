import { useEffect, useRef } from 'react'
import { useVoice } from '../context/VoiceProvider'
import { useWhiteGlove } from '../context/WhiteGloveProvider'

export function VoiceFeedback() {
  const { speak, isListening } = useVoice()
  const { state } = useWhiteGlove()
  const lastReasoningRef = useRef<string | null>(null)

  useEffect(() => {
    if (
      isListening &&
      state.aiReasoning &&
      state.aiReasoning !== lastReasoningRef.current &&
      !state.isLoading
    ) {
      lastReasoningRef.current = state.aiReasoning
      speak(state.aiReasoning)
    }
  }, [state.aiReasoning, state.isLoading, isListening, speak])

  return null
}
