import { useEffect } from 'react'
import { useWhiteGlove } from '../context/WhiteGloveProvider'

export function EngagementTracker() {
  const { state, dispatch } = useWhiteGlove()
  
  useEffect(() => {
    const scrollProgress = state.pageState.scrollPosition
    const timeEngaged = state.pageState.timeOnPage / 1000
    const interactions = state.interactionCount
    
    const engagementScore = Math.min(
      (scrollProgress * 30) + 
      (Math.min(timeEngaged, 60) / 60 * 30) + 
      (Math.min(interactions, 5) / 5 * 40),
      100
    )
    
    let ctaHue = 262
    if (engagementScore > 70) {
      ctaHue = 142
    } else if (engagementScore > 40) {
      ctaHue = 45
    }
    
    document.documentElement.style.setProperty('--scroll-progress', String(scrollProgress))
    document.documentElement.style.setProperty('--engagement-level', String(engagementScore / 100))
    document.documentElement.style.setProperty('--cta-hue', String(ctaHue))
    
  }, [state.pageState.scrollPosition, state.pageState.timeOnPage, state.interactionCount])
  
  return null
}
