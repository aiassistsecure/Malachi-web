import { useState, useRef, useCallback } from "react"
import { Link } from "wouter"
import { 
  ArrowLeft, Package, Zap, MessageSquare, List, Box, 
  Play, Copy, Check, Terminal, Code, AlertTriangle,
  Loader2, ChevronDown, ChevronRight, Send
} from "lucide-react"
import { cn } from "@/lib/utils"
import { 
  AiAssistClient, 
  AuthenticationError, 
  RateLimitError, 
  APIError,
  type ChatCompletionChunk,
  type Workspace,
  type WorkspaceMessage,
  type Model
} from "@aiassist-secure/core"

type TabId = "quickstart" | "chat" | "models" | "workspaces" | "errors"

interface TabProps {
  id: TabId
  label: string
  icon: React.ReactNode
  active: boolean
  onClick: () => void
}

function Tab({ label, icon, active, onClick }: TabProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
        active 
          ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" 
          : "text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800"
      )}
    >
      {icon}
      {label}
    </button>
  )
}

function CodeBlock({ code, language = "typescript" }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="relative group">
      <div className="absolute top-2 right-2 flex items-center gap-2">
        <span className="text-xs text-neutral-500">{language}</span>
        <button
          onClick={handleCopy}
          className="p-1.5 rounded bg-neutral-700/50 hover:bg-neutral-600 transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5 text-neutral-400" />}
        </button>
      </div>
      <pre className="bg-neutral-900 border border-neutral-700 rounded-lg p-4 overflow-x-auto text-sm">
        <code className="text-neutral-300">{code}</code>
      </pre>
    </div>
  )
}

function QuickStartTab() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-white mb-2">Installation</h3>
        <CodeBlock code="npm install @aiassist-secure/core" language="bash" />
      </div>

      <div>
        <h3 className="text-lg font-semibold text-white mb-2">Basic Setup</h3>
        <CodeBlock code={`import { AiAssistClient } from '@aiassist-secure/core'

const client = new AiAssistClient({
  apiKey: 'aai_your_api_key',
  // baseURL: 'https://api.aiassist.net' // default
})

// Chat Completions (OpenAI-compatible)
const response = await client.chat.completions.create({
  messages: [
    { role: 'system', content: 'You are a helpful assistant.' },
    { role: 'user', content: 'Hello!' }
  ],
  model: 'llama-3.3-70b-versatile'
})

console.log(response.choices[0].message.content)`} />
      </div>

      <div>
        <h3 className="text-lg font-semibold text-white mb-2">Streaming</h3>
        <CodeBlock code={`const stream = await client.chat.completions.create({
  messages: [{ role: 'user', content: 'Tell me a story' }],
  stream: true
})

for await (const chunk of stream) {
  const content = chunk.choices[0]?.delta?.content
  if (content) process.stdout.write(content)
}`} />
      </div>

      <div>
        <h3 className="text-lg font-semibold text-white mb-2">Configuration Options</h3>
        <CodeBlock code={`const client = new AiAssistClient({
  apiKey: 'aai_xxx',
  baseURL: 'https://api.aiassist.net',  // Custom endpoint
  timeout: 30000,                        // Request timeout (ms)
  maxRetries: 3,                         // Retry on failure
  defaultHeaders: {                      // Extra headers
    'X-Custom-Header': 'value'
  }
})`} />
      </div>
    </div>
  )
}

function ChatCompletionsTab({ apiKey, endpoint }: { apiKey: string; endpoint: string }) {
  const [messages, setMessages] = useState<Array<{ role: string; content: string }>>([])
  const [input, setInput] = useState("")
  const [isStreaming, setIsStreaming] = useState(false)
  const [streamedContent, setStreamedContent] = useState("")
  const [model, setModel] = useState("llama-3.3-70b-versatile")
  const [useStreaming, setUseStreaming] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const sendMessage = async () => {
    if (!input.trim() || !apiKey) return
    setError(null)

    const userMessage = { role: "user", content: input }
    const newMessages = [...messages, userMessage]
    setMessages(newMessages)
    setInput("")
    setIsStreaming(true)
    setStreamedContent("")

    try {
      const client = new AiAssistClient({ apiKey, baseURL: endpoint })

      if (useStreaming) {
        const stream = await client.chat.completions.create({
          messages: newMessages.map(m => ({ 
            role: m.role as 'user' | 'assistant' | 'system', 
            content: m.content 
          })),
          model,
          stream: true
        }) as AsyncGenerator<ChatCompletionChunk>

        let fullContent = ""
        for await (const chunk of stream) {
          const content = chunk.choices[0]?.delta?.content
          if (content) {
            fullContent += content
            setStreamedContent(fullContent)
          }
        }
        setMessages([...newMessages, { role: "assistant", content: fullContent }])
        setStreamedContent("")
      } else {
        const response = await client.chat.completions.create({
          messages: newMessages.map(m => ({ 
            role: m.role as 'user' | 'assistant' | 'system', 
            content: m.content 
          })),
          model,
          stream: false
        })
        const content = 'choices' in response ? response.choices[0]?.message?.content || "" : ""
        setMessages([...newMessages, { role: "assistant", content }])
      }
    } catch (err) {
      if (err instanceof AuthenticationError) {
        setError("Authentication failed. Check your API key.")
      } else if (err instanceof RateLimitError) {
        setError(`Rate limited. Retry after ${err.retryAfter}s`)
      } else if (err instanceof APIError) {
        setError(`API Error: ${err.message}`)
      } else {
        setError(String(err))
      }
    } finally {
      setIsStreaming(false)
    }
  }

  if (!apiKey) {
    return (
      <div className="p-6 rounded-xl bg-yellow-500/10 border border-yellow-500/30 text-yellow-300">
        Enter your API key at the top to test chat completions.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <label className="text-sm text-neutral-400">Model:</label>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="bg-neutral-800 border border-neutral-700 rounded px-3 py-1.5 text-sm text-white"
          >
            <option value="llama-3.3-70b-versatile">llama-3.3-70b-versatile</option>
            <option value="llama-3.1-8b-instant">llama-3.1-8b-instant</option>
            <option value="mixtral-8x7b-32768">mixtral-8x7b-32768</option>
            <option value="gemma2-9b-it">gemma2-9b-it</option>
          </select>
        </div>
        <label className="flex items-center gap-2 text-sm text-neutral-400 cursor-pointer">
          <input
            type="checkbox"
            checked={useStreaming}
            onChange={(e) => setUseStreaming(e.target.checked)}
            className="rounded border-neutral-600 bg-neutral-800"
          />
          Enable streaming
        </label>
        {messages.length > 0 && (
          <button
            onClick={() => setMessages([])}
            className="text-sm text-red-400 hover:text-red-300"
          >
            Clear chat
          </button>
        )}
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          {error}
        </div>
      )}

      <div className="h-[300px] bg-neutral-900 border border-neutral-700 rounded-xl p-4 overflow-y-auto space-y-4">
        {messages.length === 0 && !isStreaming && (
          <div className="h-full flex items-center justify-center text-neutral-500 text-sm">
            Start a conversation to test chat completions
          </div>
        )}
        {messages.map((msg, i) => (
          <div
            key={i}
            className={cn(
              "p-3 rounded-lg max-w-[80%]",
              msg.role === "user"
                ? "bg-emerald-500/20 text-emerald-100 ml-auto"
                : "bg-neutral-800 text-neutral-200"
            )}
          >
            <div className="text-xs text-neutral-500 mb-1">{msg.role}</div>
            <div className="whitespace-pre-wrap">{msg.content}</div>
          </div>
        ))}
        {isStreaming && streamedContent && (
          <div className="p-3 rounded-lg bg-neutral-800 text-neutral-200 max-w-[80%]">
            <div className="text-xs text-neutral-500 mb-1">assistant</div>
            <div className="whitespace-pre-wrap">{streamedContent}</div>
            <span className="inline-block w-2 h-4 bg-emerald-400 animate-pulse ml-0.5" />
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage()}
          placeholder="Type a message..."
          className="flex-1 bg-neutral-800 border border-neutral-700 rounded-lg px-4 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500"
          disabled={isStreaming}
        />
        <button
          onClick={sendMessage}
          disabled={isStreaming || !input.trim()}
          className="px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium flex items-center gap-2 transition-colors"
        >
          {isStreaming ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          Send
        </button>
      </div>

      <div className="pt-4 border-t border-neutral-700">
        <h4 className="text-sm font-medium text-neutral-300 mb-2">Code Example</h4>
        <CodeBlock code={`const client = new AiAssistClient({ apiKey: '${apiKey.slice(0, 12)}...' })

const ${useStreaming ? 'stream' : 'response'} = await client.chat.completions.create({
  messages: [{ role: 'user', content: '${input || 'Hello!'}' }],
  model: '${model}',
  stream: ${useStreaming}
})${useStreaming ? `

for await (const chunk of stream) {
  console.log(chunk.choices[0]?.delta?.content)
}` : `

console.log(response.choices[0].message.content)`}`} />
      </div>
    </div>
  )
}

function ModelsTab({ apiKey, endpoint }: { apiKey: string; endpoint: string }) {
  const [models, setModels] = useState<Model[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchModels = async () => {
    if (!apiKey) return
    setLoading(true)
    setError(null)

    try {
      const client = new AiAssistClient({ apiKey, baseURL: endpoint })
      const list = await client.models.list()
      setModels(list)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }

  if (!apiKey) {
    return (
      <div className="p-6 rounded-xl bg-yellow-500/10 border border-yellow-500/30 text-yellow-300">
        Enter your API key at the top to list available models.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <button
        onClick={fetchModels}
        disabled={loading}
        className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-medium flex items-center gap-2 transition-colors"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <List className="w-4 h-4" />}
        Fetch Models
      </button>

      {error && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
          {error}
        </div>
      )}

      {models.length > 0 && (
        <div className="bg-neutral-900 border border-neutral-700 rounded-xl overflow-hidden">
          <div className="grid grid-cols-3 gap-4 p-3 bg-neutral-800 text-sm font-medium text-neutral-400">
            <div>Model ID</div>
            <div>Owner</div>
            <div>Object</div>
          </div>
          {models.map((model) => (
            <div key={model.id} className="grid grid-cols-3 gap-4 p-3 border-t border-neutral-700 text-sm">
              <div className="text-emerald-400 font-mono">{model.id}</div>
              <div className="text-neutral-300">{model.owned_by}</div>
              <div className="text-neutral-500">{model.object}</div>
            </div>
          ))}
        </div>
      )}

      <div className="pt-4 border-t border-neutral-700">
        <h4 className="text-sm font-medium text-neutral-300 mb-2">Code Example</h4>
        <CodeBlock code={`const client = new AiAssistClient({ apiKey: '${apiKey.slice(0, 12)}...' })

const models = await client.models.list()

models.forEach(model => {
  console.log(\`\${model.id} - \${model.owned_by}\`)
})`} />
      </div>
    </div>
  )
}

function WorkspacesTab({ apiKey, endpoint }: { apiKey: string; endpoint: string }) {
  const [workspace, setWorkspace] = useState<Workspace | null>(null)
  const [messages, setMessages] = useState<WorkspaceMessage[]>([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [expandedSection, setExpandedSection] = useState<string | null>("create")

  const createWorkspace = async () => {
    if (!apiKey) return
    setLoading(true)
    setError(null)

    try {
      const client = new AiAssistClient({ apiKey, baseURL: endpoint })
      const result = await client.workspaces.create({
        system_prompt: "You are a helpful assistant for SDK testing.",
        initial_message: "Hello from the Core SDK!"
      })
      setWorkspace(result.workspace)
      setMessages(result.messages)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }

  const sendMessage = async () => {
    if (!workspace || !input.trim()) return
    setLoading(true)
    setError(null)

    try {
      const client = new AiAssistClient({ apiKey, baseURL: endpoint })
      const result = await client.workspaces.sendMessage(workspace.id, input)
      setMessages([...messages, result.user_message, ...result.responses])
      setInput("")
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }

  const endConversation = async () => {
    if (!workspace) return
    try {
      const client = new AiAssistClient({ apiKey, baseURL: endpoint })
      await client.workspaces.endConversation(workspace.id)
      setWorkspace(null)
      setMessages([])
    } catch {}
  }

  if (!apiKey) {
    return (
      <div className="p-6 rounded-xl bg-yellow-500/10 border border-yellow-500/30 text-yellow-300">
        Enter your API key at the top to test workspaces.
      </div>
    )
  }

  const Section = ({ id, title, children }: { id: string; title: string; children: React.ReactNode }) => (
    <div className="border border-neutral-700 rounded-lg overflow-hidden">
      <button
        onClick={() => setExpandedSection(expandedSection === id ? null : id)}
        className="w-full flex items-center justify-between p-3 bg-neutral-800 hover:bg-neutral-700 transition-colors"
      >
        <span className="font-medium text-white">{title}</span>
        {expandedSection === id ? <ChevronDown className="w-4 h-4 text-neutral-400" /> : <ChevronRight className="w-4 h-4 text-neutral-400" />}
      </button>
      {expandedSection === id && (
        <div className="p-4 bg-neutral-900">{children}</div>
      )}
    </div>
  )

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
          {error}
        </div>
      )}

      <Section id="create" title="workspaces.create()">
        <div className="space-y-3">
          <p className="text-sm text-neutral-400">
            Create a new workspace with optional system prompt and initial message.
          </p>
          <button
            onClick={createWorkspace}
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-medium flex items-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            Create Workspace
          </button>
          {workspace && (
            <div className="p-3 bg-neutral-800 rounded-lg text-sm">
              <div className="text-neutral-400">Workspace ID:</div>
              <div className="text-emerald-400 font-mono break-all">{workspace.id}</div>
              <div className="text-neutral-400 mt-2">Mode: <span className="text-white">{workspace.mode}</span></div>
              <div className="text-neutral-400">Status: <span className="text-white">{workspace.status}</span></div>
            </div>
          )}
          <CodeBlock code={`const result = await client.workspaces.create({
  system_prompt: 'You are a helpful assistant.',
  initial_message: 'Hello!'
})

console.log(result.workspace.id)
console.log(result.messages)`} />
        </div>
      </Section>

      <Section id="send" title="workspaces.sendMessage()">
        <div className="space-y-3">
          <p className="text-sm text-neutral-400">
            Send a message to a workspace and receive AI responses.
          </p>
          {!workspace ? (
            <p className="text-sm text-yellow-400">Create a workspace first to test messaging.</p>
          ) : (
            <>
              <div className="h-[200px] bg-neutral-800 rounded-lg p-3 overflow-y-auto space-y-2">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      "p-2 rounded text-sm",
                      msg.role === "user" ? "bg-emerald-500/20 text-emerald-100" : "bg-neutral-700 text-neutral-200"
                    )}
                  >
                    <span className="text-xs text-neutral-500">{msg.role}: </span>
                    {msg.content}
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                  placeholder="Type a message..."
                  className="flex-1 bg-neutral-800 border border-neutral-700 rounded px-3 py-2 text-sm text-white"
                />
                <button
                  onClick={sendMessage}
                  disabled={loading || !input.trim()}
                  className="px-3 py-2 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm"
                >
                  Send
                </button>
                <button
                  onClick={endConversation}
                  className="px-3 py-2 rounded bg-red-600/20 hover:bg-red-600/40 text-red-400 text-sm"
                >
                  End
                </button>
              </div>
            </>
          )}
          <CodeBlock code={`const result = await client.workspaces.sendMessage(
  workspaceId,
  'Hello!'
)

console.log(result.user_message)     // Your message
console.log(result.responses)        // AI responses
console.log(result.mode)             // 'ai' | 'shadow' | 'takeover'
console.log(result.pending_approval) // Shadow mode flag`} />
        </div>
      </Section>

      <Section id="other" title="Other Methods">
        <div className="space-y-4">
          <div>
            <h5 className="text-sm font-medium text-white mb-2">workspaces.get(id)</h5>
            <CodeBlock code={`const workspace = await client.workspaces.get(workspaceId)`} />
          </div>
          <div>
            <h5 className="text-sm font-medium text-white mb-2">workspaces.getByClientId(clientId)</h5>
            <CodeBlock code={`const result = await client.workspaces.getByClientId(clientId)
if (result.exists) {
  console.log(result.workspace, result.messages)
}`} />
          </div>
          <div>
            <h5 className="text-sm font-medium text-white mb-2">workspaces.getMessages(id)</h5>
            <CodeBlock code={`const messages = await client.workspaces.getMessages(workspaceId)`} />
          </div>
          <div>
            <h5 className="text-sm font-medium text-white mb-2">workspaces.sendTypingPreview(id, text)</h5>
            <CodeBlock code={`// Show typing indicator to human agents
await client.workspaces.sendTypingPreview(workspaceId, 'User is typing...')`} />
          </div>
          <div>
            <h5 className="text-sm font-medium text-white mb-2">workspaces.endConversation(id)</h5>
            <CodeBlock code={`await client.workspaces.endConversation(workspaceId)`} />
          </div>
        </div>
      </Section>
    </div>
  )
}

function ErrorsTab() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-white mb-2">Error Types</h3>
        <p className="text-sm text-neutral-400 mb-4">
          The SDK throws specific error types for different failure scenarios.
        </p>
      </div>

      <div className="space-y-4">
        <div className="p-4 bg-neutral-900 border border-neutral-700 rounded-xl">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-red-400" />
            <h4 className="font-medium text-red-400">AuthenticationError</h4>
          </div>
          <p className="text-sm text-neutral-400 mb-3">Thrown when API key is invalid or missing (HTTP 401)</p>
          <CodeBlock code={`import { AuthenticationError } from '@aiassist-secure/core'

try {
  await client.chat.completions.create({ ... })
} catch (err) {
  if (err instanceof AuthenticationError) {
    console.log('Invalid API key!')
    // err.status === 401
    // err.code === 'invalid_api_key'
  }
}`} />
        </div>

        <div className="p-4 bg-neutral-900 border border-neutral-700 rounded-xl">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-yellow-400" />
            <h4 className="font-medium text-yellow-400">RateLimitError</h4>
          </div>
          <p className="text-sm text-neutral-400 mb-3">Thrown when rate limit is exceeded (HTTP 429)</p>
          <CodeBlock code={`import { RateLimitError } from '@aiassist-secure/core'

try {
  await client.chat.completions.create({ ... })
} catch (err) {
  if (err instanceof RateLimitError) {
    console.log(\`Rate limited! Retry after \${err.retryAfter}s\`)
    // err.status === 429
    // err.retryAfter === seconds to wait
  }
}`} />
        </div>

        <div className="p-4 bg-neutral-900 border border-neutral-700 rounded-xl">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-orange-400" />
            <h4 className="font-medium text-orange-400">APIError</h4>
          </div>
          <p className="text-sm text-neutral-400 mb-3">Generic API error for other HTTP failures</p>
          <CodeBlock code={`import { APIError } from '@aiassist-secure/core'

try {
  await client.workspaces.get('invalid-id')
} catch (err) {
  if (err instanceof APIError) {
    console.log(\`API Error: \${err.message}\`)
    console.log(\`Status: \${err.status}\`)
    console.log(\`Code: \${err.code}\`)
  }
}`} />
        </div>

        <div className="p-4 bg-neutral-900 border border-neutral-700 rounded-xl">
          <div className="flex items-center gap-2 mb-2">
            <Code className="w-4 h-4 text-blue-400" />
            <h4 className="font-medium text-blue-400">Base Class: AiAssistError</h4>
          </div>
          <p className="text-sm text-neutral-400 mb-3">All SDK errors extend this base class</p>
          <CodeBlock code={`import { AiAssistError } from '@aiassist-secure/core'

try {
  await client.chat.completions.create({ ... })
} catch (err) {
  if (err instanceof AiAssistError) {
    // Catches any SDK error
    console.log(err.message, err.status, err.code)
  }
}`} />
        </div>
      </div>
    </div>
  )
}

export default function CoreSDKTestPage() {
  const [apiKey, setApiKey] = useState("")
  const [endpoint, setEndpoint] = useState("https://api.aiassist.net")
  const [activeTab, setActiveTab] = useState<TabId>("quickstart")

  const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: "quickstart", label: "Quick Start", icon: <Zap className="w-4 h-4" /> },
    { id: "chat", label: "Chat Completions", icon: <MessageSquare className="w-4 h-4" /> },
    { id: "models", label: "Models", icon: <List className="w-4 h-4" /> },
    { id: "workspaces", label: "Workspaces", icon: <Box className="w-4 h-4" /> },
    { id: "errors", label: "Error Handling", icon: <AlertTriangle className="w-4 h-4" /> },
  ]

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link href="/">
              <a className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 transition-colors">
                <ArrowLeft className="w-5 h-5" />
              </a>
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <Package className="w-6 h-6 text-emerald-400" />
                <h1 className="text-2xl font-bold">@aiassist-secure/core</h1>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-medium">
                  v3
                </span>
              </div>
              <p className="text-neutral-400 text-sm mt-1">
                Framework-agnostic TypeScript SDK for any JavaScript runtime
              </p>
            </div>
          </div>
          <a
            href="https://www.npmjs.com/package/@aiassist-secure/core"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-sm transition-colors"
          >
            <Terminal className="w-4 h-4" />
            npm
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 p-4 bg-neutral-900 rounded-xl border border-neutral-800">
          <div>
            <label className="block text-sm text-neutral-400 mb-1">API Key</label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="aai_your_api_key"
              className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-sm text-neutral-400 mb-1">Endpoint</label>
            <input
              type="text"
              value={endpoint}
              onChange={(e) => setEndpoint(e.target.value)}
              className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {tabs.map((tab) => (
            <Tab
              key={tab.id}
              {...tab}
              active={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
            />
          ))}
        </div>

        <div className="bg-neutral-900/50 border border-neutral-800 rounded-xl p-6">
          {activeTab === "quickstart" && <QuickStartTab />}
          {activeTab === "chat" && <ChatCompletionsTab apiKey={apiKey} endpoint={endpoint} />}
          {activeTab === "models" && <ModelsTab apiKey={apiKey} endpoint={endpoint} />}
          {activeTab === "workspaces" && <WorkspacesTab apiKey={apiKey} endpoint={endpoint} />}
          {activeTab === "errors" && <ErrorsTab />}
        </div>

        <div className="mt-8 pt-6 border-t border-neutral-800 flex items-center justify-between text-sm text-neutral-500">
          <div className="flex items-center gap-4">
            <Link href="/sdk-test">
              <a className="hover:text-white transition-colors">← React SDK (v2)</a>
            </Link>
            <Link href="/v2">
              <a className="hover:text-white transition-colors">WhiteGlove Demo</a>
            </Link>
          </div>
          <div>
            Built with WhiteGlove
          </div>
        </div>
      </div>
    </div>
  )
}
