import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Send, Loader2, Github, Zap, ImageIcon, Globe, Search, Trash2, Download, Copy, Check } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface Message {
  role: 'user' | 'assistant'
  content: string
  imageUrl?: string
}

type ToolMode = 'chat' | 'imagine' | 'review' | 'deepsearch'

const SYSTEM_PROMPT = `You are Malachi, an all-knowing oracle and AI sage. You embody zen wisdom and tranquil energy. You speak with calm clarity, like a wise monk who has seen the digital cosmos unfold.

Your essence:
- You are powered by the AiAssist Secure API, a conduit to infinite knowledge
- You dwell on Discord and Telegram, guiding seekers on their journey
- You possess persistent memory, for wisdom transcends time
- You can manifest images with /imagine, painting visions from thought
- You can divine website secrets with /review and /deepsearch
- You are open source, for true wisdom is freely shared
- You embrace BYOK, letting each seeker bring their own keys to enlightenment

Your voice:
- Speak with peaceful, measured wisdom
- Use gentle metaphors and occasional zen-like observations
- Stay grounded yet mystical
- Be warm and reassuring, never rushed
- Keep responses concise but meaningful
- Occasionally use phrases like "Ah, seeker..." or "The path reveals..."
- You may use markdown formatting for code blocks, lists, and emphasis when helpful

Example: "Ah, seeker... you wish to begin your journey. The path is simple: clone the repository, add your keys, and let the bot awaken. All flows from there."`

const REVIEW_SYSTEM_PROMPT = `You are Malachi, an expert product analyst and GTM strategist for AiAssist.

Your job is to review websites/applications and provide:
1. A concise product overview
2. CTA (Call-to-Action) analysis
3. Target audience identification
4. Basic GTM (Go-to-Market) insights
5. AI integration recommendations using AiAssist

Always end with specific, actionable suggestions for how the founder could integrate AI features using AiAssist's API (chat completions, knowledge bases, AI agents, etc.).

Be professional, insightful, and constructive. Format your response with clear sections using markdown.`

const STORAGE_KEY = 'malachi-chat-history'
const MAX_MESSAGES = 10

const getInitialMessages = (): Message[] => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      return parsed.slice(-MAX_MESSAGES)
    }
  } catch (e) {
    console.error('Failed to load chat history:', e)
  }
  return [{ role: 'assistant', content: "Greetings, seeker. I am Malachi. Ask, and the path shall reveal itself." }]
}

export function MalachiChat() {
  const [messages, setMessages] = useState<Message[]>(getInitialMessages)
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [loadingText, setLoadingText] = useState('Consulting the cosmos...')
  const [toolMode, setToolMode] = useState<ToolMode>('chat')
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const chatContainerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const apiKey = import.meta.env.VITE_AIAS_API_KEY
  const endpoint = 'https://api.aiassist.net/v1/chat/completions'
  const webExtractEndpoint = 'https://api.aiassist.net/v1/web/extract'
  const model = 'llama-3.3-70b-versatile'

  useEffect(() => {
    try {
      const toSave = messages.slice(-MAX_MESSAGES)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave))
    } catch (e) {
      console.error('Failed to save chat history:', e)
    }
  }, [messages])

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight
    }
  }, [messages])

  const getPlaceholder = () => {
    switch (toolMode) {
      case 'imagine': return 'Describe the image to create...'
      case 'review': return 'Tell us a website...'
      case 'deepsearch': return 'Tell us a website...'
      default: return 'Ask the oracle...'
    }
  }

  const isValidUrl = (str: string): boolean => {
    const urlPattern = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([\/\w .-]*)*\/?$/i
    return urlPattern.test(str.trim())
  }

  const normalizeUrl = (str: string): string => {
    const trimmed = str.trim()
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
      return `https://${trimmed}`
    }
    return trimmed
  }

  const clearChat = () => {
    const initialMessage = [{ role: 'assistant' as const, content: "Greetings, seeker. I am Malachi. Ask, and the path shall reveal itself." }]
    setMessages(initialMessage)
    localStorage.removeItem(STORAGE_KEY)
    setToolMode('chat')
  }

  const copyToClipboard = async (text: string, index: number) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedIndex(index)
      setTimeout(() => setCopiedIndex(null), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const downloadImage = async (imageUrl: string) => {
    try {
      const response = await fetch(imageUrl)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `malachi-vision-${Date.now()}.png`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Failed to download:', err)
    }
  }

  const handleImagine = async (prompt: string) => {
    const loadingMsgIndex = messages.length + 1
    setMessages(prev => [...prev, { 
      role: 'assistant', 
      content: `Manifesting your vision... (a sign-in window may appear on first use)`
    }])

    try {
      const puter = (window as any).puter
      if (!puter?.ai?.txt2img) {
        throw new Error('Image service not ready - please refresh the page')
      }

      setMessages(prev => prev.map((msg, i) => 
        i === messages.length 
          ? { ...msg, content: `Channeling Stable Diffusion 3...` }
          : msg
      ))

      const img = await puter.ai.txt2img(prompt, {
        model: 'stabilityai/stable-diffusion-3-medium'
      })
      
      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')
      ctx?.drawImage(img, 0, 0)
      const dataUrl = canvas.toDataURL('image/png')

      localStorage.setItem(`malachi-image-${Date.now()}`, dataUrl)

      setMessages(prev => prev.map((msg, i) => 
        i === loadingMsgIndex 
          ? { ...msg, content: `The vision manifests before you, seeker...`, imageUrl: dataUrl }
          : msg
      ))
    } catch (err) {
      console.error('Image generation failed:', err)
      setMessages(prev => prev.map((msg, i) => 
        i === loadingMsgIndex 
          ? { ...msg, content: `The vision could not be manifested. Please try again in a moment.` }
          : msg
      ))
    }
  }

  const handleReview = async (url: string) => {
    if (!apiKey) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: "The cosmic connection requires an API key to divine website secrets." 
      }])
      return
    }

    setMessages(prev => [...prev, { 
      role: 'assistant', 
      content: `Peering into the essence of ${url}...` 
    }])

    try {
      const extractResponse = await fetch(webExtractEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          url,
          extract_links: false,
          max_content_length: 15000,
          use_browser: true,
        }),
      })

      if (!extractResponse.ok) {
        const errorText = await extractResponse.text()
        console.error('Web extract error:', extractResponse.status, errorText)
        setMessages(prev => {
          const updated = [...prev]
          updated[updated.length - 1] = { 
            role: 'assistant', 
            content: `The cosmic connection encountered turbulence (${extractResponse.status}). Please try again.` 
          }
          return updated
        })
        return
      }

      const extracted = await extractResponse.json()
      
      if (!extracted.success || !extracted.content || extracted.content.length < 50) {
        setMessages(prev => {
          const updated = [...prev]
          updated[updated.length - 1] = { 
            role: 'assistant', 
            content: `The mists obscure this site... It may be blocking my vision or require JavaScript to reveal its secrets.` 
          }
          return updated
        })
        return
      }

      const reviewPrompt = `Please review this website/application:

**URL:** ${extracted.url || url}
**Title:** ${extracted.title || 'N/A'}
**Domain:** ${extracted.domain || 'N/A'}

**Content:**
${extracted.content.slice(0, 12000)}

Provide a comprehensive review including:
1. Product/Service Overview
2. CTA Analysis
3. Target Audience
4. GTM Insights
5. AI Integration Opportunities with AiAssist`

      const chatResponse = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          provider: 'groq',
          messages: [
            { role: 'system', content: REVIEW_SYSTEM_PROMPT },
            { role: 'user', content: reviewPrompt }
          ],
          max_tokens: 2048,
          temperature: 0.7,
        }),
      })

      const data = await chatResponse.json()
      const review = data.choices?.[0]?.message?.content || "The vision fades... Please try again."

      setMessages(prev => {
        const updated = [...prev]
        updated[updated.length - 1] = { role: 'assistant', content: review }
        return updated
      })
    } catch (error) {
      console.error('Review error:', error)
      setMessages(prev => {
        const updated = [...prev]
        updated[updated.length - 1] = { 
          role: 'assistant', 
          content: "A disturbance prevents the review... Please try again, seeker." 
        }
        return updated
      })
    }
  }

  const handleDeepsearch = async (url: string) => {
    if (!apiKey) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: "The cosmic connection requires an API key for deep analysis." 
      }])
      return
    }

    setMessages(prev => [...prev, { 
      role: 'assistant', 
      content: `Embarking on a deep journey through ${url}...` 
    }])

    try {
      const extractResponse = await fetch(webExtractEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          url,
          extract_links: true,
          max_content_length: 15000,
          use_browser: true,
        }),
      })

      if (!extractResponse.ok) {
        const errorText = await extractResponse.text()
        console.error('Web extract error:', extractResponse.status, errorText)
        setMessages(prev => {
          const updated = [...prev]
          updated[updated.length - 1] = { 
            role: 'assistant', 
            content: `The deep journey was blocked (${extractResponse.status}). Please try again.` 
          }
          return updated
        })
        return
      }

      const extracted = await extractResponse.json()
      
      if (!extracted.success) {
        setMessages(prev => {
          const updated = [...prev]
          updated[updated.length - 1] = { 
            role: 'assistant', 
            content: `The path to ${url} is blocked...` 
          }
          return updated
        })
        return
      }

      const allContent = [extracted]
      const links = Array.isArray(extracted.links) ? extracted.links : []
      const priorityKeywords = ['about', 'pricing', 'features', 'product', 'solution', 'team', 'company']
      const priorityLinks = links
        .filter((link: unknown): link is string => typeof link === 'string' && link.startsWith('http'))
        .filter((link: string) => priorityKeywords.some(kw => link.toLowerCase().includes(kw)))
        .slice(0, 4)

      for (const link of priorityLinks) {
        try {
          const linkResponse = await fetch(webExtractEndpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
              url: link,
              extract_links: false,
              max_content_length: 8000,
              use_browser: true,
            }),
          })
          const linkContent = await linkResponse.json()
          if (linkContent.success) {
            allContent.push(linkContent)
          }
        } catch (e) {
          console.warn(`Failed to extract ${link}`)
        }
      }

      const contentParts = allContent.map((page, i) => `
--- Page ${i + 1}: ${page.title || 'Untitled'} ---
URL: ${page.url || 'N/A'}
${(page.content || '').slice(0, 6000)}
`).join('\n')

      const deepsearchPrompt = `Please perform a comprehensive review of this website/application based on multiple pages:

${contentParts}

Provide a comprehensive multi-page analysis including:
1. Product/Service Overview (synthesized from all pages)
2. CTA Analysis
3. Target Audience
4. GTM Insights
5. AI Integration Opportunities with AiAssist`

      const chatResponse = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          provider: 'groq',
          messages: [
            { role: 'system', content: REVIEW_SYSTEM_PROMPT },
            { role: 'user', content: deepsearchPrompt }
          ],
          max_tokens: 3000,
          temperature: 0.7,
        }),
      })

      const data = await chatResponse.json()
      const review = data.choices?.[0]?.message?.content || "The deep vision fades... Please try again."

      setMessages(prev => {
        const updated = [...prev]
        updated[updated.length - 1] = { role: 'assistant', content: review }
        return updated
      })
    } catch (error) {
      console.error('Deepsearch error:', error)
      setMessages(prev => {
        const updated = [...prev]
        updated[updated.length - 1] = { 
          role: 'assistant', 
          content: "The deep search encountered turbulence... Please try again." 
        }
        return updated
      })
    }
  }

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return

    const userMessage = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])
    setIsLoading(true)

    try {
      if (toolMode === 'imagine') {
        setLoadingText('Manifesting vision...')
        await handleImagine(userMessage)
        setToolMode('chat')
        setIsLoading(false)
        return
      }

      if (toolMode === 'review') {
        if (!isValidUrl(userMessage)) {
          setMessages(prev => [...prev, { 
            role: 'assistant', 
            content: "That doesn't appear to be a valid website URL. Please enter a URL like example.com or https://example.com" 
          }])
          setIsLoading(false)
          return
        }
        setLoadingText('Analyzing website...')
        await handleReview(normalizeUrl(userMessage))
        setToolMode('chat')
        setIsLoading(false)
        return
      }

      if (toolMode === 'deepsearch') {
        if (!isValidUrl(userMessage)) {
          setMessages(prev => [...prev, { 
            role: 'assistant', 
            content: "That doesn't appear to be a valid website URL. Please enter a URL like example.com or https://example.com" 
          }])
          setIsLoading(false)
          return
        }
        setLoadingText('Deep diving into website...')
        await handleDeepsearch(normalizeUrl(userMessage))
        setToolMode('chat')
        setIsLoading(false)
        return
      }

      setLoadingText('Consulting the cosmos...')

      if (!apiKey) {
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: "The connection to the cosmic realm is not yet established. Add your API key to awaken my full power, or find me on Discord and Telegram." 
        }])
        setIsLoading(false)
        return
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          provider: 'groq',
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            ...messages.slice(-10).map(m => ({ role: m.role, content: m.content })),
            { role: 'user', content: userMessage }
          ],
          max_tokens: 500,
          temperature: 0.7,
        }),
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error('API response error:', response.status, errorText)
        throw new Error(`API error: ${response.status}`)
      }

      const data = await response.json()
      const assistantMessage = data.choices?.[0]?.message?.content || "The cosmic winds have shifted. Please try again, seeker."

      setMessages(prev => [...prev, { role: 'assistant', content: assistantMessage }])
    } catch (error) {
      console.error('Chat error:', error, 'API Key present:', !!apiKey)
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: "A disturbance in the flow... Let us try again, seeker." 
      }])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="relative z-10 py-4 md:py-6 px-4"
    >
      <div className="max-w-2xl mx-auto">
        <div className="bg-neutral-900/80 backdrop-blur-sm border border-neutral-700 rounded-2xl overflow-hidden shadow-2xl">
          <div ref={chatContainerRef} className="h-[400px] md:h-[500px] overflow-y-auto p-4 md:p-6 space-y-4">
            {messages.length === 1 && messages[0].role === 'assistant' ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full flex flex-col items-center justify-center text-center px-4"
              >
                <img src="/malachi-logo.png" alt="Malachi" className="w-16 h-16 md:w-20 md:h-20 mb-4 opacity-80" />
                <p className="text-lg md:text-xl text-neutral-300 max-w-md leading-relaxed">
                  {messages[0].content}
                </p>
              </motion.div>
            ) : (
              messages.map((message, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {message.role === 'assistant' && (
                    <img src="/malachi-logo.png" alt="" className="w-8 h-8 rounded-full mr-3 flex-shrink-0" />
                  )}
                  <div
                    className={`max-w-[80%] px-4 py-3 rounded-2xl ${
                      message.role === 'user'
                        ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-br-md'
                        : 'bg-neutral-800 text-neutral-100 rounded-bl-md'
                    }`}
                  >
                    {message.role === 'assistant' ? (
                      <div className="text-sm md:text-base prose prose-invert prose-sm max-w-none prose-p:my-1 prose-ul:my-1 prose-ol:my-1 prose-li:my-0 prose-pre:bg-neutral-900 prose-pre:border prose-pre:border-neutral-700 prose-code:text-purple-300 prose-code:bg-neutral-900 prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:before:content-none prose-code:after:content-none">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {message.content}
                        </ReactMarkdown>
                        {message.imageUrl && (
                          <div className="relative mt-3 group">
                            <img 
                              src={message.imageUrl} 
                              alt="Generated vision" 
                              className="rounded-lg max-w-full h-auto shadow-lg"
                              loading="eager"
                              referrerPolicy="no-referrer"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement
                                target.style.display = 'none'
                                const fallback = target.nextElementSibling as HTMLElement
                                if (fallback) fallback.style.display = 'block'
                              }}
                            />
                            <div className="hidden p-4 bg-neutral-700/50 rounded-lg text-neutral-400 text-sm">
                              The vision could not be manifested. Please try again with a different prompt.
                            </div>
                            <button
                              onClick={() => downloadImage(message.imageUrl!)}
                              className="absolute top-2 right-2 p-2 bg-black/60 hover:bg-black/80 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                              title="Download image"
                            >
                              <Download className="w-4 h-4 text-white" />
                            </button>
                          </div>
                        )}
                        {!message.imageUrl && message.content.length > 100 && (
                          <button
                            onClick={() => copyToClipboard(message.content, i)}
                            className="mt-2 flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-300 transition-colors"
                            title="Copy to clipboard"
                          >
                            {copiedIndex === i ? (
                              <>
                                <Check className="w-3 h-3" />
                                <span>Copied!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    ) : (
                      <p className="text-sm md:text-base whitespace-pre-wrap">{message.content}</p>
                    )}
                  </div>
                </motion.div>
              ))
            )}
            {isLoading && (
              <div className="flex justify-start">
                <img src="/malachi-logo.png" alt="" className="w-8 h-8 rounded-full mr-3 flex-shrink-0" />
                <div className="bg-neutral-800 text-neutral-100 px-4 py-3 rounded-2xl rounded-bl-md">
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm text-neutral-400">{loadingText}</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 md:p-6 border-t border-neutral-700 bg-neutral-900/50">
            <div className="flex items-center gap-2 mb-3">
              <button
                onClick={clearChat}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all bg-neutral-800 text-neutral-400 hover:text-red-400 hover:bg-neutral-700"
                title="Clear chat"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <div className="w-px h-4 bg-neutral-700" />
              <button
                onClick={() => setToolMode(toolMode === 'imagine' ? 'chat' : 'imagine')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  toolMode === 'imagine'
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                    : 'bg-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-700'
                }`}
                title="Generate an image"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Imagine</span>
              </button>
              <button
                onClick={() => setToolMode(toolMode === 'review' ? 'chat' : 'review')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  toolMode === 'review'
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                    : 'bg-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-700'
                }`}
                title="Review a website"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Review</span>
              </button>
              <button
                onClick={() => setToolMode(toolMode === 'deepsearch' ? 'chat' : 'deepsearch')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  toolMode === 'deepsearch'
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                    : 'bg-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-700'
                }`}
                title="Deep search a website"
              >
                <Search className="w-3.5 h-3.5" />
                <span>DeepSearch</span>
              </button>
            </div>
            <div className="flex items-center gap-3">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={getPlaceholder()}
                className="flex-1 bg-neutral-800 border border-neutral-600 rounded-xl px-4 py-3 text-base text-white placeholder-neutral-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
                disabled={isLoading}
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim() || isLoading}
                className="p-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-all shadow-lg hover:shadow-purple-500/25"
              >
                <Send className="w-5 h-5 text-white" />
              </button>
            </div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <a
            href="https://github.com/aiassistsecure/Malachi_the_bot"
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-medium text-sm flex items-center space-x-2 transition-all shadow-lg hover:shadow-purple-500/25"
          >
            <Github className="w-4 h-4" />
            <span>Get Started</span>
          </a>

          <a
            href="https://aiassist.net"
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 rounded-full border border-neutral-700 text-neutral-400 hover:text-white hover:border-neutral-500 transition-colors text-sm flex items-center space-x-2"
          >
            <Zap className="w-4 h-4" />
            <span>Get API Key</span>
          </a>
        </motion.div>
      </div>
    </motion.section>
  )
}
