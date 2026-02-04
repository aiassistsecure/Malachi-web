import { createContext, useContext, useReducer, useEffect, ReactNode } from 'react'
import type { UserEvent, PageState, Mutation } from '../lib/types'
import { callAiAS } from '../lib/aiasClient'

interface WhiteGloveState {
  events: UserEvent[]
  pageState: PageState
  mutations: Mutation
  isLoading: boolean
  debugMode: boolean
  aiReasoning: string | null
  interactionCount: number
  focusedSection: string | null
}

type Action =
  | { type: 'ADD_EVENT'; event: UserEvent }
  | { type: 'SET_MUTATIONS'; mutations: Mutation; reasoning?: string; focusSection?: string | null }
  | { type: 'SET_LOADING'; isLoading: boolean }
  | { type: 'TOGGLE_DEBUG' }
  | { type: 'UPDATE_PAGE_STATE'; updates: Partial<PageState> }
  | { type: 'CLEAR_EVENTS' }
  | { type: 'CLEAR_FOCUS' }

const initialState: WhiteGloveState = {
  events: [],
  pageState: {
    visibleSections: ['hero', 'features', 'how-it-works', 'pricing', 'cta'],
    hiddenSections: [],
    activePersona: null,
    scrollPosition: 0,
    timeOnPage: 0,
    interactionCount: 0,
  },
  mutations: {},
  isLoading: false,
  debugMode: false,
  aiReasoning: null,
  interactionCount: 0,
  focusedSection: null,
}

function reducer(state: WhiteGloveState, action: Action): WhiteGloveState {
  switch (action.type) {
    case 'ADD_EVENT':
      return {
        ...state,
        events: [...state.events.slice(-50), action.event],
        interactionCount: state.interactionCount + 1,
      }
    case 'SET_MUTATIONS':
      const newShow = action.mutations.show || []
      const existingShow = state.mutations.show || []
      const addedSections = newShow.filter(s => !existingShow.includes(s))
      
      let focusSection: string | null
      if (action.focusSection !== undefined) {
        focusSection = action.focusSection
      } else if (addedSections.length > 0) {
        focusSection = addedSections[0]
      } else if (newShow.length > 0 && state.focusedSection && !newShow.includes(state.focusedSection)) {
        focusSection = newShow[0]
      } else {
        focusSection = state.focusedSection
      }
      
      return {
        ...state,
        mutations: { ...state.mutations, ...action.mutations },
        aiReasoning: action.reasoning || state.aiReasoning,
        isLoading: false,
        focusedSection: focusSection,
      }
    case 'CLEAR_FOCUS':
      return {
        ...state,
        focusedSection: null,
      }
    case 'SET_LOADING':
      return { ...state, isLoading: action.isLoading }
    case 'TOGGLE_DEBUG':
      return { ...state, debugMode: !state.debugMode }
    case 'UPDATE_PAGE_STATE':
      return {
        ...state,
        pageState: { ...state.pageState, ...action.updates },
      }
    case 'CLEAR_EVENTS':
      return { ...state, events: [] }
    default:
      return state
  }
}

interface WhiteGloveContextValue {
  state: WhiteGloveState
  dispatch: React.Dispatch<Action>
  trackEvent: (event: Omit<UserEvent, 'timestamp'>) => void
  sendCommand: (command: string) => Promise<void>
}

const WhiteGloveContext = createContext<WhiteGloveContextValue | null>(null)

export function WhiteGloveProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  const trackEvent = (event: Omit<UserEvent, 'timestamp'>) => {
    const fullEvent = { ...event, timestamp: Date.now() }
    console.log('[WhiteGlove Event]', fullEvent.type, fullEvent)
    dispatch({
      type: 'ADD_EVENT',
      event: fullEvent,
    })
  }

  const sendCommand = async (command: string) => {
    trackEvent({ type: 'command', command })
    dispatch({ type: 'SET_LOADING', isLoading: true })

    try {
      const response = await callAiAS(command, state.pageState, state.events)
      dispatch({
        type: 'SET_MUTATIONS',
        mutations: response.mutations,
        reasoning: response.reasoning,
      })

      const showSections = response.mutations.show || []
      
      if (response.mutations.navigation?.scrollTo) {
        const targetId = response.mutations.navigation.scrollTo
        
        if (!targetId.startsWith('deep-')) {
          dispatch({ type: 'CLEAR_FOCUS' })
        }
        
        setTimeout(() => {
          const element = document.getElementById(targetId)
          if (element) {
            const yOffset = -80
            const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset
            window.scrollTo({ top: y, behavior: 'smooth' })
            if (response.mutations.navigation?.highlight) {
              element.classList.add('ring-2', 'ring-primary', 'ring-offset-2', 'ring-offset-background')
              setTimeout(() => {
                element.classList.remove('ring-2', 'ring-primary', 'ring-offset-2', 'ring-offset-background')
              }, 2000)
            }
          }
        }, 100)
      } else if (showSections.length > 0) {
        setTimeout(() => {
          const element = document.getElementById(showSections[0])
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' })
          }
        }, 700)
      } else {
        dispatch({ type: 'CLEAR_FOCUS' })
      }
    } catch (error) {
      console.error('WhiteGlove AI error:', error)
      dispatch({ type: 'SET_LOADING', isLoading: false })
    }
  }

  useEffect(() => {
    if (!window.location.hash) {
      window.scrollTo(0, 0)
    }
    
    const startTime = Date.now()
    const interval = setInterval(() => {
      dispatch({
        type: 'UPDATE_PAGE_STATE',
        updates: { timeOnPage: Date.now() - startTime },
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY / (document.body.scrollHeight - window.innerHeight)
      dispatch({
        type: 'UPDATE_PAGE_STATE',
        updates: { scrollPosition },
      })
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    let exitIntentTriggered = false
    
    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 0 && !exitIntentTriggered) {
        exitIntentTriggered = true
        trackEvent({ type: 'exit_intent', target: 'viewport-top' })
        
        dispatch({
          type: 'SET_MUTATIONS',
          mutations: {
            css: { '--exit-intent-active': '1' },
            show: ['exit-offer'],
          },
          reasoning: 'Detected exit intent - showing special offer',
          focusSection: null,
        })
        
        setTimeout(() => { 
          exitIntentTriggered = false
          dispatch({
            type: 'SET_MUTATIONS',
            mutations: { css: { '--exit-intent-active': '0' } },
            focusSection: null,
          })
        }, 10000)
      }
    }
    
    document.addEventListener('mouseleave', handleMouseLeave)
    return () => document.removeEventListener('mouseleave', handleMouseLeave)
  }, [])

  useEffect(() => {
    const hash = window.location.hash.slice(1)
    if (hash && hash.startsWith('deep-')) {
      dispatch({
        type: 'SET_MUTATIONS',
        mutations: { show: [hash] },
        reasoning: `Deep link to ${hash}`,
      })
      setTimeout(() => {
        const element = document.getElementById(hash)
        element?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 100)
    }
  }, [])

  return (
    <WhiteGloveContext.Provider value={{ state, dispatch, trackEvent, sendCommand }}>
      {children}
    </WhiteGloveContext.Provider>
  )
}

export function useWhiteGlove() {
  const context = useContext(WhiteGloveContext)
  if (!context) {
    throw new Error('useWhiteGlove must be used within WhiteGloveProvider')
  }
  return context
}
