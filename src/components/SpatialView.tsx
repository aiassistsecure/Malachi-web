"use client"
import { useState, useCallback, createContext, useContext, ReactNode } from 'react'
import { motion, AnimatePresence, PanInfo } from 'framer-motion'
import { ArrowLeft, X, ChevronDown } from 'lucide-react'
import { cn } from '../lib/utils'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { ContentItem } from '../lib/content'

interface SpatialContextType {
  currentView: 'directory' | 'content'
  activeContent: ContentItem | null
  enterRoom: (content: ContentItem) => void
  exitRoom: () => void
  canSwipe: boolean
  allContent: ContentItem[]
  navigateNext: () => void
  navigatePrev: () => void
}

const SpatialContext = createContext<SpatialContextType | null>(null)

export function useSpatial() {
  const ctx = useContext(SpatialContext)
  if (!ctx) throw new Error('useSpatial must be used within SpatialProvider')
  return ctx
}

interface SpatialProviderProps {
  children: ReactNode
  content: ContentItem[]
}

export function SpatialProvider({ children, content }: SpatialProviderProps) {
  const [currentView, setCurrentView] = useState<'directory' | 'content'>('directory')
  const [activeContent, setActiveContent] = useState<ContentItem | null>(null)

  const enterRoom = useCallback((item: ContentItem) => {
    setActiveContent(item)
    setCurrentView('content')
  }, [])

  const exitRoom = useCallback(() => {
    setCurrentView('directory')
    setTimeout(() => setActiveContent(null), 400)
  }, [])

  const navigateNext = useCallback(() => {
    if (!activeContent) return
    const idx = content.findIndex(c => c.slug === activeContent.slug)
    if (idx < content.length - 1) {
      setActiveContent(content[idx + 1])
    }
  }, [activeContent, content])

  const navigatePrev = useCallback(() => {
    if (!activeContent) return
    const idx = content.findIndex(c => c.slug === activeContent.slug)
    if (idx > 0) {
      setActiveContent(content[idx - 1])
    }
  }, [activeContent, content])

  return (
    <SpatialContext.Provider value={{
      currentView,
      activeContent,
      enterRoom,
      exitRoom,
      canSwipe: true,
      allContent: content,
      navigateNext,
      navigatePrev,
    }}>
      {children}
    </SpatialContext.Provider>
  )
}

interface SpatialViewportProps {
  directory: ReactNode
  className?: string
}

export function SpatialViewport({ directory, className }: SpatialViewportProps) {
  const { currentView, activeContent, exitRoom, navigateNext, navigatePrev, allContent } = useSpatial()
  
  const currentIndex = activeContent ? allContent.findIndex(c => c.slug === activeContent.slug) : -1
  const hasNext = currentIndex < allContent.length - 1
  const hasPrev = currentIndex > 0

  return (
    <div className={cn("relative w-full min-h-screen overflow-hidden", className)}>
      <AnimatePresence mode="wait">
        {currentView === 'directory' ? (
          <motion.div
            key="directory"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05, filter: 'blur(10px)' }}
            transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="w-full"
          >
            {directory}
          </motion.div>
        ) : (
          <motion.div
            key="content"
            initial={{ opacity: 0, scale: 0.9, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -30 }}
            transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="w-full min-h-screen"
          >
            <ContentRoom 
              content={activeContent!} 
              onExit={exitRoom}
              onNext={hasNext ? navigateNext : undefined}
              onPrev={hasPrev ? navigatePrev : undefined}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

interface ContentRoomProps {
  content: ContentItem
  onExit: () => void
  onNext?: () => void
  onPrev?: () => void
}

function SwipeHandle({ onSwipeDown }: { onSwipeDown: () => void }) {
  const handleDragEnd = useCallback((_: any, info: PanInfo) => {
    if (info.offset.y > 80 || info.velocity.y > 500) {
      onSwipeDown()
    }
  }, [onSwipeDown])

  return (
    <motion.div
      drag="y"
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={0.3}
      onDragEnd={handleDragEnd}
      className="absolute top-0 left-0 right-0 h-16 z-40 flex items-center justify-center cursor-grab active:cursor-grabbing md:hidden"
    >
      <motion.div 
        className="flex flex-col items-center gap-1 text-neutral-600"
        whileDrag={{ scale: 1.1 }}
      >
        <ChevronDown className="w-5 h-5" />
        <span className="text-[10px] uppercase tracking-wider">Pull to close</span>
      </motion.div>
    </motion.div>
  )
}

function ContentRoom({ content, onExit, onNext, onPrev }: ContentRoomProps) {
  const Icon = content.iconComponent

  return (
    <div className="relative min-h-screen bg-black/[0.96]">
      {/* Mobile swipe handle - doesn't block content scroll */}
      <SwipeHandle onSwipeDown={onExit} />
      
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="sticky top-0 z-50 bg-black/80 backdrop-blur-xl border-b border-neutral-800"
      >
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={onExit}
            className="flex items-center gap-2 text-neutral-400 hover:text-white transition-colors group"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="text-sm">Back to Directory</span>
          </button>
          
          <div className="flex items-center gap-2">
            {onPrev && (
              <button
                onClick={onPrev}
                className="px-3 py-1.5 text-sm text-neutral-400 hover:text-white border border-neutral-700 hover:border-neutral-500 rounded-lg transition-colors"
              >
                ← Prev
              </button>
            )}
            {onNext && (
              <button
                onClick={onNext}
                className="px-3 py-1.5 text-sm text-neutral-400 hover:text-white border border-neutral-700 hover:border-neutral-500 rounded-lg transition-colors"
              >
                Next →
              </button>
            )}
          </div>
          
          <button
            onClick={onExit}
            className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-lg transition-colors md:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="max-w-4xl mx-auto px-4 py-8 md:py-12"
      >
        <div className="flex items-center gap-4 mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30 flex items-center justify-center">
            <Icon className="w-7 h-7 text-purple-400" />
          </div>
          <div>
            <span className="text-xs uppercase tracking-wider text-neutral-500">{content.category}</span>
            <h1 className="text-3xl md:text-4xl font-bold text-white">{content.title}</h1>
          </div>
        </div>

        <article className="prose-content">
          <ReactMarkdown 
            remarkPlugins={[remarkGfm]}
            components={{
              h1: ({ children }) => (
                <h1 className="text-3xl md:text-4xl font-bold text-white mt-8 mb-6 pb-4 border-b border-neutral-800">
                  {children}
                </h1>
              ),
              h2: ({ children }) => (
                <h2 className="text-2xl md:text-3xl font-semibold text-white mt-12 mb-6 flex items-center gap-3">
                  <span className="w-1 h-8 bg-gradient-to-b from-purple-500 to-pink-500 rounded-full" />
                  {children}
                </h2>
              ),
              h3: ({ children }) => (
                <h3 className="text-xl md:text-2xl font-medium text-white mt-8 mb-4">
                  {children}
                </h3>
              ),
              p: ({ children }) => (
                <p className="text-neutral-300 leading-relaxed text-base md:text-lg mb-6">
                  {children}
                </p>
              ),
              strong: ({ children }) => (
                <strong className="text-white font-semibold">{children}</strong>
              ),
              em: ({ children }) => (
                <em className="text-purple-300 not-italic">{children}</em>
              ),
              ul: ({ children }) => (
                <ul className="space-y-3 my-6 ml-0 list-none">
                  {children}
                </ul>
              ),
              ol: ({ children }) => (
                <ol className="space-y-3 my-6 ml-0 list-none counter-reset-item">
                  {children}
                </ol>
              ),
              li: ({ children, ...props }) => {
                const isOrdered = (props as any).node?.parent?.tagName === 'ol'
                return (
                  <li className="flex items-start gap-3 text-neutral-300">
                    <span className={cn(
                      "flex-shrink-0 mt-1.5",
                      isOrdered 
                        ? "w-6 h-6 rounded-full bg-purple-500/20 text-purple-400 text-xs flex items-center justify-center font-medium"
                        : "w-2 h-2 rounded-full bg-gradient-to-r from-purple-500 to-pink-500"
                    )}>
                      {isOrdered ? (props as any).index + 1 : null}
                    </span>
                    <span className="flex-1">{children}</span>
                  </li>
                )
              },
              a: ({ href, children }) => (
                <a 
                  href={href} 
                  className="text-purple-400 hover:text-purple-300 underline underline-offset-4 decoration-purple-500/50 hover:decoration-purple-400 transition-colors"
                  target={href?.startsWith('http') ? '_blank' : undefined}
                  rel={href?.startsWith('http') ? 'noopener noreferrer' : undefined}
                >
                  {children}
                </a>
              ),
              code: ({ children, className }) => {
                const isBlock = className?.includes('language-')
                if (isBlock) {
                  return (
                    <code className="block text-sm">{children}</code>
                  )
                }
                return (
                  <code className="px-2 py-1 bg-neutral-800 text-purple-300 rounded-md text-sm font-mono">
                    {children}
                  </code>
                )
              },
              pre: ({ children }) => (
                <pre className="my-6 p-4 bg-neutral-900 border border-neutral-800 rounded-xl overflow-x-auto">
                  {children}
                </pre>
              ),
              blockquote: ({ children }) => (
                <blockquote className="my-6 pl-6 border-l-4 border-purple-500 bg-purple-500/5 py-4 pr-4 rounded-r-xl">
                  <div className="text-neutral-300 italic">{children}</div>
                </blockquote>
              ),
              table: ({ children }) => (
                <div className="my-8 overflow-x-auto rounded-xl border border-neutral-800">
                  <table className="w-full border-collapse">
                    {children}
                  </table>
                </div>
              ),
              thead: ({ children }) => (
                <thead className="bg-neutral-800/80">{children}</thead>
              ),
              th: ({ children }) => (
                <th className="px-4 py-3 text-left text-sm font-semibold text-white border-b border-neutral-700">
                  {children}
                </th>
              ),
              td: ({ children }) => (
                <td className="px-4 py-3 text-sm text-neutral-300 border-b border-neutral-800">
                  {children}
                </td>
              ),
              tr: ({ children }) => (
                <tr className="hover:bg-neutral-800/30 transition-colors">{children}</tr>
              ),
              hr: () => (
                <hr className="my-10 border-none h-px bg-gradient-to-r from-transparent via-neutral-700 to-transparent" />
              ),
            }}
          >
            {content.content}
          </ReactMarkdown>
        </article>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="max-w-4xl mx-auto px-4 py-8 border-t border-neutral-800"
      >
        <div className="flex items-center justify-between">
          {onPrev ? (
            <button
              onClick={onPrev}
              className="flex items-center gap-2 text-neutral-400 hover:text-white transition-colors group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span>Previous</span>
            </button>
          ) : <div />}
          
          <button
            onClick={onExit}
            className="px-4 py-2 text-sm bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg transition-colors"
          >
            Back to Directory
          </button>
          
          {onNext ? (
            <button
              onClick={onNext}
              className="flex items-center gap-2 text-neutral-400 hover:text-white transition-colors group"
            >
              <span>Next</span>
              <ArrowLeft className="w-4 h-4 rotate-180 group-hover:translate-x-1 transition-transform" />
            </button>
          ) : <div />}
        </div>
      </motion.div>

    </div>
  )
}

interface DoorCardProps {
  content: ContentItem
  index: number
}

export function DoorCard({ content, index }: DoorCardProps) {
  const { enterRoom } = useSpatial()
  const Icon = content.iconComponent

  return (
    <motion.button
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 + index * 0.05 }}
      onClick={() => enterRoom(content)}
      className={cn(
        "w-full group flex items-center gap-4 p-4 rounded-xl",
        "bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.05] hover:border-purple-500/30",
        "transition-all duration-300 text-left",
        "hover:scale-[1.02] hover:shadow-lg hover:shadow-purple-500/10"
      )}
    >
      <motion.div 
        className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20 flex items-center justify-center group-hover:border-purple-500/40 transition-colors"
        whileHover={{ scale: 1.1, rotate: 5 }}
      >
        <Icon className="w-6 h-6 text-purple-400 group-hover:text-purple-300 transition-colors" />
      </motion.div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="font-medium text-white group-hover:text-purple-300 transition-colors">
            {content.title}
          </h3>
          <motion.svg 
            className="w-4 h-4 text-neutral-600 group-hover:text-purple-400 transition-colors" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
            initial={{ x: 0 }}
            whileHover={{ x: 4 }}
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </motion.svg>
        </div>
        <p className="text-sm text-neutral-500 truncate group-hover:text-neutral-400 transition-colors">
          {content.description}
        </p>
      </div>
    </motion.button>
  )
}
