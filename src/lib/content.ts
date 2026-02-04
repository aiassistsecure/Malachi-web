import { Blocks, Wrench, Sparkles, DollarSign, LayoutList, HelpCircle, FileText, LucideIcon } from 'lucide-react'

export interface ContentItem {
  slug: string
  title: string
  icon: string
  iconComponent: LucideIcon
  description: string
  category: string
  order: number
  content: string
}

export interface ContentCategory {
  name: string
  items: ContentItem[]
}

const iconMap: Record<string, LucideIcon> = {
  Blocks,
  Wrench,
  Sparkles,
  DollarSign,
  LayoutList,
  HelpCircle,
  FileText,
}

const contentModules = import.meta.glob('../content/*.md', { 
  query: '?raw',
  import: 'default',
  eager: true 
}) as Record<string, string>

function parseFrontmatter(raw: string): { frontmatter: Record<string, string>; content: string } {
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  if (!match) {
    return { frontmatter: {}, content: raw }
  }
  
  const frontmatterBlock = match[1]
  const content = match[2].trim()
  
  const frontmatter: Record<string, string> = {}
  frontmatterBlock.split('\n').forEach(line => {
    const colonIndex = line.indexOf(':')
    if (colonIndex > 0) {
      const key = line.slice(0, colonIndex).trim()
      const value = line.slice(colonIndex + 1).trim()
      frontmatter[key] = value
    }
  })
  
  return { frontmatter, content }
}

export function loadContent(): ContentItem[] {
  const items: ContentItem[] = []
  
  for (const [path, raw] of Object.entries(contentModules)) {
    const slug = path.replace('../content/', '').replace('.md', '')
    const { frontmatter, content } = parseFrontmatter(raw)
    
    items.push({
      slug,
      title: frontmatter.title || slug,
      icon: frontmatter.icon || 'FileText',
      iconComponent: iconMap[frontmatter.icon] || FileText,
      description: frontmatter.description || '',
      category: frontmatter.category || 'Uncategorized',
      order: parseInt(frontmatter.order || '99', 10),
      content,
    })
  }
  
  return items.sort((a, b) => a.order - b.order)
}

export function groupByCategory(items: ContentItem[]): ContentCategory[] {
  const categoryMap = new Map<string, ContentItem[]>()
  
  items.forEach(item => {
    const existing = categoryMap.get(item.category) || []
    existing.push(item)
    categoryMap.set(item.category, existing)
  })
  
  const categoryOrder = ['Getting Started', 'Business']
  
  return Array.from(categoryMap.entries())
    .sort(([a], [b]) => {
      const aIndex = categoryOrder.indexOf(a)
      const bIndex = categoryOrder.indexOf(b)
      if (aIndex === -1 && bIndex === -1) return a.localeCompare(b)
      if (aIndex === -1) return 1
      if (bIndex === -1) return -1
      return aIndex - bIndex
    })
    .map(([name, items]) => ({ name, items }))
}

export function findContentBySlug(items: ContentItem[], slug: string): ContentItem | undefined {
  return items.find(item => item.slug === slug)
}

export function findContentByQuery(items: ContentItem[], query: string): ContentItem | undefined {
  const q = query.toLowerCase()
  return items.find(item => 
    item.title.toLowerCase().includes(q) ||
    item.description.toLowerCase().includes(q) ||
    item.slug.toLowerCase().includes(q)
  )
}
