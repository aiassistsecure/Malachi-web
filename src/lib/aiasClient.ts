import type { AIResponse, PageState, UserEvent } from './types'

interface AiASConfig {
  apiKey: string
  endpoint: string
  model: string
}

const DEFAULT_CONFIG: AiASConfig = {
  apiKey: import.meta.env.VITE_AIAS_API_KEY || import.meta.env.VITE_LANDING_PAGE_API_KEY || '',
  endpoint: import.meta.env.VITE_AIAS_ENDPOINT || 'https://api.aiassist.net/v1/chat/completions',
  model: import.meta.env.VITE_AIAS_MODEL || 'llama-3.3-70b-versatile',
}

let config: AiASConfig = { ...DEFAULT_CONFIG }

export function configureAiAS(newConfig: Partial<AiASConfig>) {
  config = { ...config, ...newConfig }
}

export function getAiASConfig(): AiASConfig {
  return { ...config }
}

const SYSTEM_PROMPT = `You are the Malachi website assistant. Help users navigate and learn about Malachi, an open-source AI bot for Discord and Telegram.

## Available Content Pages
- integration: Quick Start - Get Malachi running in 5 minutes
- architecture: System Architecture - How Malachi works
- features: Core Features - What Malachi can do
- commands: Commands - Full reference for bot commands
- pricing: Pricing Model - Free and open source info
- plans: Use Cases - Real-world scenarios
- faq: FAQ - Common questions

## Mutation Types
1. **Navigation**: Open content pages
2. **Show/Hide**: Reveal or hide sections

## Response Format
{
  "reasoning": "Brief explanation",
  "mutations": {
    "navigation": { "scrollTo": "section-id", "highlight": true/false },
    "show": ["section-ids"],
    "hide": ["section-ids"]
  }
}

## Voice Guidelines
- Speak naturally and conversationally
- Keep it brief (1-2 sentences)
- Sound helpful like a friendly guide`

export async function callAiAS(
  command: string,
  pageState: PageState,
  recentEvents: UserEvent[]
): Promise<AIResponse> {
  if (!config.apiKey) {
    console.warn('Malachi: No API key configured. Using local matching.')
    return getMockResponse(command)
  }

  const userMessage = JSON.stringify({
    command,
    currentState: {
      visibleSections: pageState.visibleSections,
      scrollPosition: Math.round(pageState.scrollPosition * 100),
      timeOnPage: Math.round(pageState.timeOnPage / 1000),
      activePersona: pageState.activePersona,
    },
    recentEvents: recentEvents.slice(-5).map(e => ({
      type: e.type,
      target: e.target,
      command: e.command,
    })),
  })

  try {
    const response = await fetch(config.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userMessage },
        ],
        response_format: { type: 'json_object' },
        max_tokens: 500,
        temperature: 0.7,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('API error:', response.status, errorText)
      return getMockResponse(command)
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content

    if (!content) {
      console.error('No content in response')
      return getMockResponse(command)
    }

    try {
      let jsonContent = content.trim()
      
      const jsonMatch = jsonContent.match(/```(?:json)?\s*([\s\S]*?)```/)
      if (jsonMatch) {
        jsonContent = jsonMatch[1].trim()
      }
      
      const parsed = JSON.parse(jsonContent) as AIResponse
      return {
        reasoning: parsed.reasoning || 'Adapting based on your request.',
        mutations: parsed.mutations || {},
      }
    } catch (parseError) {
      console.error('Failed to parse response:', parseError, content)
      return getMockResponse(command)
    }
  } catch (error) {
    console.error('Network error:', error)
    return getMockResponse(command)
  }
}

export interface VoiceIntentResult {
  targetSlug: string | null
  spokenResponse: string
}

interface ContentInfo {
  slug: string
  title: string
  description: string
  body?: string
}

const VOICE_INTENT_PROMPT = `You are the Malachi website assistant. Help users navigate and learn about Malachi, an open-source AI bot for Discord and Telegram powered by AiAssist.

## Knowledge Base
{KNOWLEDGE}

## Your Capabilities
1. **Answer questions** - If the user asks a specific question, answer using the knowledge base
2. **Navigate** - If the user wants to see a page, open it for them
3. **Chat** - For greetings or unclear requests, respond naturally

## Response Format
{
  "targetSlug": "page-slug to open, or null if just answering",
  "spokenResponse": "Your spoken response (2-3 sentences max)"
}

## Examples
- "how do I get started" → { "targetSlug": "integration", "spokenResponse": "Here's the quick start guide to get Malachi running." }
- "show me the commands" → { "targetSlug": "commands", "spokenResponse": "Opening the command reference." }
- "what can Malachi do" → { "targetSlug": "features", "spokenResponse": "Let me show you what Malachi can do." }
- "is it free" → { "targetSlug": "pricing", "spokenResponse": "Yes, Malachi is free and open source. Here's the pricing info." }
- "hello" → { "targetSlug": null, "spokenResponse": "Hi! I'm here to help you learn about Malachi. What would you like to know?" }

## Guidelines
- Speak naturally and conversationally
- Keep responses brief but helpful
- Don't read out URLs or code`

export async function detectVoiceIntent(
  command: string,
  availableContent: ContentInfo[]
): Promise<VoiceIntentResult> {
  if (!config.apiKey) {
    console.warn('Malachi: No API key configured. Using local matching.')
    return getLocalVoiceMatch(command, availableContent)
  }

  const knowledgeBase = availableContent
    .map(c => {
      const summary = c.body 
        ? c.body.slice(0, 500).replace(/[#*`]/g, '') 
        : c.description
      return `### ${c.title} (/${c.slug})\n${summary}`
    })
    .join('\n\n')

  const systemPrompt = VOICE_INTENT_PROMPT.replace('{KNOWLEDGE}', knowledgeBase)

  try {
    const response = await fetch(config.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `User said: "${command}"` },
        ],
        response_format: { type: 'json_object' },
        max_tokens: 150,
        temperature: 0.3,
      }),
    })

    if (!response.ok) {
      console.error('Voice Intent error:', response.status)
      return getLocalVoiceMatch(command, availableContent)
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content

    if (!content) {
      return getLocalVoiceMatch(command, availableContent)
    }

    try {
      const parsed = JSON.parse(content) as VoiceIntentResult
      return {
        targetSlug: parsed.targetSlug || null,
        spokenResponse: parsed.spokenResponse || "I'm on it.",
      }
    } catch {
      return getLocalVoiceMatch(command, availableContent)
    }
  } catch (error) {
    console.error('Voice Intent network error:', error)
    return getLocalVoiceMatch(command, availableContent)
  }
}

function getLocalVoiceMatch(command: string, content: ContentInfo[]): VoiceIntentResult {
  const words = command.toLowerCase().split(/\s+/)
  
  const keywordMap: Record<string, string[]> = {
    'integration': ['start', 'setup', 'install', 'begin', 'quick'],
    'architecture': ['architecture', 'works', 'system', 'how', 'technical'],
    'features': ['features', 'can', 'do', 'capabilities', 'what'],
    'commands': ['commands', 'command', 'slash', 'ask', 'imagine', 'review'],
    'pricing': ['pricing', 'price', 'cost', 'free', 'pay'],
    'plans': ['use', 'cases', 'examples', 'scenarios', 'why'],
    'faq': ['faq', 'questions', 'help', 'support', 'how'],
    'providers': ['providers', 'provider', 'llm', 'models', 'openai', 'anthropic', 'groq', 'gemini', 'mistral', 'claude', 'gpt', 'byok'],
  }
  
  for (const [slug, keywords] of Object.entries(keywordMap)) {
    if (words.some(word => keywords.includes(word))) {
      const match = content.find(c => c.slug === slug)
      if (match) {
        return {
          targetSlug: match.slug,
          spokenResponse: `Opening ${match.title}.`,
        }
      }
    }
  }
  
  const directMatch = content.find(item => 
    words.some(word => 
      word.length > 3 && (
        item.title.toLowerCase().includes(word) ||
        item.slug.toLowerCase().includes(word)
      )
    )
  )
  
  if (directMatch) {
    return {
      targetSlug: directMatch.slug,
      spokenResponse: `Opening ${directMatch.title}.`,
    }
  }
  
  return {
    targetSlug: null,
    spokenResponse: "I can help you with quick start, features, commands, pricing, or FAQ. What would you like?",
  }
}

function getMockResponse(command: string): AIResponse {
  const lowerCommand = command.toLowerCase()

  if (lowerCommand.includes('start') || lowerCommand.includes('setup') || lowerCommand.includes('install')) {
    return {
      reasoning: "Here's how to get started with Malachi.",
      mutations: {
        navigation: { scrollTo: 'integration', highlight: true },
      },
    }
  }

  if (lowerCommand.includes('command') || lowerCommand.includes('slash')) {
    return {
      reasoning: "Let me show you the available commands.",
      mutations: {
        navigation: { scrollTo: 'commands', highlight: true },
      },
    }
  }

  if (lowerCommand.includes('architecture') || lowerCommand.includes('how') || lowerCommand.includes('work')) {
    return {
      reasoning: "Here's how Malachi works.",
      mutations: {
        navigation: { scrollTo: 'architecture', highlight: true },
      },
    }
  }

  if (lowerCommand.includes('feature') || lowerCommand.includes('can') || lowerCommand.includes('do')) {
    return {
      reasoning: "Here are Malachi's features.",
      mutations: {
        navigation: { scrollTo: 'features', highlight: true },
      },
    }
  }

  if (lowerCommand.includes('pricing') || lowerCommand.includes('cost') || lowerCommand.includes('free')) {
    return {
      reasoning: "Here's the pricing info.",
      mutations: {
        navigation: { scrollTo: 'pricing', highlight: true },
      },
    }
  }

  if (lowerCommand.includes('use') || lowerCommand.includes('case') || lowerCommand.includes('example')) {
    return {
      reasoning: "Here are some use cases.",
      mutations: {
        navigation: { scrollTo: 'plans', highlight: true },
      },
    }
  }

  if (lowerCommand.includes('faq') || lowerCommand.includes('question') || lowerCommand.includes('help')) {
    return {
      reasoning: "Here are the frequently asked questions.",
      mutations: {
        navigation: { scrollTo: 'faq', highlight: true },
      },
    }
  }

  return {
    reasoning: "I can help you explore Malachi's features.",
    mutations: {},
  }
}
