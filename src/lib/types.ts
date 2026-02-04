export interface UserEvent {
  type: 'scroll' | 'click' | 'hover' | 'dwell' | 'rage_click' | 'exit_intent' | 'command'
  target?: string
  depth?: number
  duration?: number
  count?: number
  command?: string
  timestamp: number
}

export interface PageState {
  visibleSections: string[]
  hiddenSections: string[]
  activePersona: string | null
  scrollPosition: number
  timeOnPage: number
  interactionCount: number
}

export interface Mutation {
  show?: string[]
  hide?: string[]
  prioritize?: string
  reorder?: string[]
  css?: Record<string, string>
  content?: Record<string, string>
  navigation?: {
    scrollTo?: string
    highlight?: boolean
  }
}

export interface AIResponse {
  reasoning: string
  mutations: Mutation
}

export interface ContentBlock {
  id: string
  title: string
  priority: 'high' | 'medium' | 'low'
  content: string
  variants?: Record<string, { headline: string; subheadline?: string }>
  mutations?: {
    allow_hide?: boolean
    allow_reorder?: boolean
    css_targets?: string[]
  }
}

export interface WhiteGloveConfig {
  aias: {
    apiKey: string
    endpoint: string
    model: string
  }
  events: {
    debounceMs: number
    batchSize: number
  }
  mutations: {
    transitionMs: number
    debugMode: boolean
  }
}
