import type { ContentBlock } from './types'

export interface ContentFrontmatter {
  id: string
  title: string
  priority: 'high' | 'medium' | 'low'
  variants?: Record<string, { headline: string; subheadline?: string; body?: string }>
  mutations?: {
    allow_hide?: boolean
    allow_reorder?: boolean
    css_targets?: string[]
    css_values?: Record<string, string[]>
  }
}

export interface ParsedContent {
  frontmatter: ContentFrontmatter
  content: string
}

export function parseMarkdown(raw: string): ParsedContent {
  const frontmatterRegex = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/
  const match = raw.match(frontmatterRegex)

  if (!match) {
    return {
      frontmatter: {
        id: 'unknown',
        title: 'Untitled',
        priority: 'medium',
      },
      content: raw,
    }
  }

  const [, frontmatterYaml, content] = match
  const frontmatter = parseYamlLike(frontmatterYaml)

  return {
    frontmatter: {
      id: frontmatter.id || 'unknown',
      title: frontmatter.title || 'Untitled',
      priority: frontmatter.priority || 'medium',
      variants: frontmatter.variants,
      mutations: frontmatter.mutations,
    },
    content: content.trim(),
  }
}

function parseYamlLike(yaml: string): Record<string, any> {
  const result: Record<string, any> = {}
  const lines = yaml.split('\n')
  let currentKey = ''
  let currentIndent = 0
  let currentObject: Record<string, any> | null = null

  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue

    const indent = line.search(/\S/)
    const colonIndex = trimmed.indexOf(':')

    if (colonIndex === -1) continue

    const key = trimmed.slice(0, colonIndex).trim()
    const value = trimmed.slice(colonIndex + 1).trim()

    if (indent === 0) {
      if (value === '' || value === '|' || value === '>') {
        result[key] = {}
        currentKey = key
        currentObject = result[key]
        currentIndent = indent
      } else {
        result[key] = parseValue(value)
        currentKey = ''
        currentObject = null
      }
    } else if (currentObject && indent > currentIndent) {
      currentObject[key] = parseValue(value)
    }
  }

  return result
}

function parseValue(value: string): any {
  if (value === 'true') return true
  if (value === 'false') return false
  if (value === 'null' || value === '') return null
  if (/^\d+$/.test(value)) return parseInt(value, 10)
  if (/^\d+\.\d+$/.test(value)) return parseFloat(value)
  if (value.startsWith('"') && value.endsWith('"')) {
    return value.slice(1, -1)
  }
  if (value.startsWith("'") && value.endsWith("'")) {
    return value.slice(1, -1)
  }
  return value
}

export function validateMutation(
  cssVar: string,
  value: string,
  allowedValues?: Record<string, string[]>
): boolean {
  if (!allowedValues) return false
  const allowed = allowedValues[cssVar]
  if (!allowed) return false
  return allowed.includes(value)
}

export function getDefaultContent(): Record<string, ContentBlock> {
  return {
    hero: {
      id: 'hero',
      title: 'Hero',
      priority: 'high',
      content: 'Websites that adapt to your visitors',
      variants: {
        default: {
          headline: 'Websites that adapt to your visitors',
          subheadline: 'AI-powered personalization in real-time.',
        },
        developer: {
          headline: 'Build adaptive UX with React',
          subheadline: 'Type-safe hooks, zero config, full control.',
        },
        founder: {
          headline: 'Convert more visitors into customers',
          subheadline: 'AI that adapts your landing page to each visitor.',
        },
      },
    },
    features: {
      id: 'features',
      title: 'Features',
      priority: 'high',
      content: 'Everything you need for adaptive UX',
    },
    'how-it-works': {
      id: 'how-it-works',
      title: 'How it Works',
      priority: 'medium',
      content: 'From behavior to personalized experience',
    },
    pricing: {
      id: 'pricing',
      title: 'Pricing',
      priority: 'high',
      content: 'Simple, transparent pricing',
    },
    cta: {
      id: 'cta',
      title: 'CTA',
      priority: 'high',
      content: 'Ready to build adaptive experiences?',
    },
  }
}
