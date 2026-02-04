"use client"
import { useState } from "react"
import { motion } from "framer-motion"
import { Spotlight } from "../components/ui/Spotlight"
import { BackgroundBeams } from "../components/ui/BackgroundBeams"
import { HoverBorderGradient } from "../components/ui/HoverBorderGradient"
import { 
  MessageSquare, Zap, Palette, Code, Users, Shield, 
  CheckCircle, XCircle, Loader2, ChevronDown, ChevronUp,
  Settings, Eye, Send
} from "lucide-react"
import { cn } from "../lib/utils"
import {
  AiAssistChat,
  AiAssistChatWidget,
  AiAssistThemeProvider,
  AiAssistAPI,
  useAiAssistTheme,
  DEFAULT_THEME,
  type Message,
  type Mode,
  type AiAssistTheme,
} from "@aiassist-secure/react"

const THEMES: Record<string, AiAssistTheme> = {
  default: DEFAULT_THEME,
  purple: {
    primary: "#8B5CF6",
    background: "#0F0F1A",
    surface: "#1A1A2E",
    text: "#FFFFFF",
    textMuted: "#9CA3AF",
    border: "#2D2D44",
    radius: "16px",
  },
  green: {
    primary: "#10B981",
    background: "#0A0F0D",
    surface: "#1A2420",
    text: "#FFFFFF",
    textMuted: "#9CA3AF",
    border: "#2D4440",
    radius: "12px",
  },
  orange: {
    primary: "#F97316",
    background: "#0F0A08",
    surface: "#1F1510",
    text: "#FFFFFF",
    textMuted: "#9CA3AF",
    border: "#3D2D20",
    radius: "8px",
  },
}

function FeatureCard({ 
  icon: Icon, 
  title, 
  description, 
  status 
}: { 
  icon: typeof MessageSquare
  title: string
  description: string
  status: "ready" | "testing" | "error"
}) {
  return (
    <div className="p-4 rounded-xl bg-neutral-900/80 border border-neutral-800 hover:border-purple-500/50 transition-colors">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center flex-shrink-0">
          <Icon className="w-5 h-5 text-purple-400" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-medium text-white">{title}</h3>
            {status === "ready" && <CheckCircle className="w-4 h-4 text-green-400" />}
            {status === "testing" && <Loader2 className="w-4 h-4 text-yellow-400 animate-spin" />}
            {status === "error" && <XCircle className="w-4 h-4 text-red-400" />}
          </div>
          <p className="text-sm text-neutral-500 mt-1">{description}</p>
        </div>
      </div>
    </div>
  )
}

function ThemePreview({ name, theme }: { name: string; theme: AiAssistTheme }) {
  return (
    <div 
      className="p-3 rounded-lg border-2 cursor-pointer transition-all hover:scale-105"
      style={{ 
        backgroundColor: theme.background,
        borderColor: theme.border,
      }}
    >
      <div 
        className="w-full h-2 rounded mb-2"
        style={{ backgroundColor: theme.primary }}
      />
      <p className="text-xs font-medium" style={{ color: theme.text }}>{name}</p>
    </div>
  )
}

function APITestPanel({ 
  apiKey, 
  setApiKey, 
  endpoint, 
  setEndpoint 
}: { 
  apiKey: string
  setApiKey: (v: string) => void
  endpoint: string
  setEndpoint: (v: string) => void
}) {
  const [testResult, setTestResult] = useState<string | null>(null)
  const [testing, setTesting] = useState(false)

  const runTest = async () => {
    if (!apiKey) {
      setTestResult("Please enter an API key")
      return
    }
    
    setTesting(true)
    setTestResult(null)
    
    try {
      const api = new AiAssistAPI({ 
        apiKey, 
        endpoint 
      })
      
      const result = await api.createWorkspace({
        initialMessage: "Hello from SDK test!",
        systemPrompt: "You are a helpful test assistant. Respond briefly.",
      })
      
      setTestResult(`Workspace created: ${result.workspace.id}\nMode: ${result.workspace.mode}\nMessages: ${result.messages.length}`)
    } catch (error) {
      setTestResult(`Error: ${error instanceof Error ? error.message : "Unknown error"}`)
    } finally {
      setTesting(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="p-3 rounded-lg bg-purple-500/10 border border-purple-500/30 text-sm text-purple-300">
        API key and endpoint are shared across all demos on this page.
      </div>
      
      <div>
        <label className="block text-sm text-neutral-400 mb-2">API Key</label>
        <input
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="aai_your_key_here"
          className="w-full px-4 py-3 rounded-lg bg-neutral-800 border border-neutral-700 text-white placeholder:text-neutral-500 focus:border-purple-500 focus:outline-none"
        />
      </div>
      
      <div>
        <label className="block text-sm text-neutral-400 mb-2">Endpoint</label>
        <input
          type="text"
          value={endpoint}
          onChange={(e) => setEndpoint(e.target.value)}
          className="w-full px-4 py-3 rounded-lg bg-neutral-800 border border-neutral-700 text-white focus:border-purple-500 focus:outline-none"
        />
      </div>
      
      <button
        onClick={runTest}
        disabled={testing}
        className="w-full py-3 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {testing ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Testing...
          </>
        ) : (
          <>
            <Send className="w-4 h-4" />
            Test API Connection
          </>
        )}
      </button>
      
      {testResult && (
        <pre className="p-4 rounded-lg bg-neutral-800 text-sm text-neutral-300 whitespace-pre-wrap overflow-x-auto">
          {testResult}
        </pre>
      )}
    </div>
  )
}

function WidgetDemo({ apiKey, endpoint }: { apiKey: string; endpoint: string }) {
  const [position, setPosition] = useState<"bottom-right" | "bottom-left">("bottom-right")
  const [showWidget, setShowWidget] = useState(false)
  const [sessionKey, setSessionKey] = useState(() => Date.now().toString())

  const resetSession = () => {
    // Clear SDK localStorage entries to force new workspace
    localStorage.removeItem("aiassist_client_id")
    localStorage.removeItem("aai_lead_captured")
    setSessionKey(Date.now().toString())
    setShowWidget(false)
  }

  return (
    <div className="space-y-4">
      {!apiKey ? (
        <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-sm text-yellow-300">
          Enter your API key in the "API Test" section first to test the widget with real data.
        </div>
      ) : (
        <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/30 text-sm text-green-300 font-mono">
          Using: {apiKey.slice(0, 12)}... → {endpoint}
        </div>
      )}
      
      <div className="flex gap-2">
        <button
          onClick={() => setPosition("bottom-right")}
          className={cn(
            "px-4 py-2 rounded-lg text-sm transition-colors",
            position === "bottom-right" 
              ? "bg-purple-600 text-white" 
              : "bg-neutral-800 text-neutral-400 hover:bg-neutral-700"
          )}
        >
          Bottom Right
        </button>
        <button
          onClick={() => setPosition("bottom-left")}
          className={cn(
            "px-4 py-2 rounded-lg text-sm transition-colors",
            position === "bottom-left" 
              ? "bg-purple-600 text-white" 
              : "bg-neutral-800 text-neutral-400 hover:bg-neutral-700"
          )}
        >
          Bottom Left
        </button>
      </div>
      
      <div className="flex gap-2">
        <button
          onClick={() => setShowWidget(!showWidget)}
          className="flex-1 py-3 rounded-lg bg-green-600 hover:bg-green-500 text-white font-medium transition-colors flex items-center justify-center gap-2"
        >
          <MessageSquare className="w-4 h-4" />
          {showWidget ? "Hide Widget" : "Show Widget Demo"}
        </button>
        <button
          onClick={resetSession}
          className="px-4 py-3 rounded-lg bg-red-600/20 hover:bg-red-600/40 text-red-400 font-medium transition-colors"
          title="Clear old session data"
        >
          Reset
        </button>
      </div>
      
      {showWidget && (
        <div className="relative h-[400px] rounded-xl bg-neutral-800 border border-neutral-700 overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center text-neutral-500">
            <p>Widget appears in {position}</p>
          </div>
          <AiAssistChatWidget
            key={`widget-${apiKey}-${endpoint}-${sessionKey}`}
            config={{
              apiKey: apiKey,
              endpoint: endpoint,
              greeting: "Hey! This is a widget demo.",
              systemPrompt: "Be helpful and friendly.",
              requireEmail: false,
            }}
            position={position}
            defaultOpen={false}
            bubbleIcon={<MessageSquare className="w-6 h-6" />}
          />
        </div>
      )}
    </div>
  )
}

function EmbeddedChatDemo({ apiKey, endpoint }: { apiKey: string; endpoint: string }) {
  const [messages, setMessages] = useState<Message[]>([])
  const [mode, setMode] = useState<Mode>("ai")
  const [sessionKey, setSessionKey] = useState(() => Date.now().toString())

  const resetSession = () => {
    localStorage.removeItem("aiassist_client_id")
    localStorage.removeItem("aai_lead_captured")
    setSessionKey(Date.now().toString())
    setMessages([])
    setMode("ai")
  }

  return (
    <div className="space-y-4">
      {!apiKey ? (
        <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-sm text-yellow-300">
          Enter your API key in the "API Test" section first to test the chat with real data.
        </div>
      ) : (
        <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/30 text-sm text-green-300 font-mono">
          Using: {apiKey.slice(0, 12)}... → {endpoint}
        </div>
      )}
      
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-4">
          <span className="text-neutral-400">Current Mode:</span>
          <span className={cn(
            "px-3 py-1 rounded-full font-medium",
            mode === "ai" ? "bg-purple-500/20 text-purple-400" : "bg-green-500/20 text-green-400"
          )}>
            {mode === "ai" ? "AI" : "Human"}
          </span>
          <span className="text-neutral-500">Messages: {messages.length}</span>
        </div>
        <button
          onClick={resetSession}
          className="px-3 py-1 rounded-lg bg-red-600/20 hover:bg-red-600/40 text-red-400 text-xs font-medium transition-colors"
        >
          Reset Session
        </button>
      </div>
      
      <div className="h-[500px] rounded-xl overflow-hidden border border-neutral-700">
        <AiAssistThemeProvider theme={THEMES.purple}>
          <AiAssistChat
            key={`chat-${apiKey}-${endpoint}-${sessionKey}`}
            config={{
              apiKey: apiKey,
              endpoint: endpoint,
              greeting: "Welcome to the embedded chat demo!",
              systemPrompt: "You are a friendly AI assistant demonstrating the AiAS React SDK.",
              requireEmail: false,
              onMessage: (msg) => setMessages((prev) => [...prev, msg]),
              onModeChange: (newMode) => setMode(newMode),
              onError: (err) => console.error("Chat error:", err),
            }}
            showHeader={true}
            showSuggestions={true}
            suggestions={[
              "What can you do?",
              "Tell me about AiAS",
              "Show me shadow mode",
            ]}
            title="AiAS Demo"
            subtitle="React SDK Integration"
          />
        </AiAssistThemeProvider>
      </div>
    </div>
  )
}

function ExportsTable() {
  const exports = [
    { name: "AiAssistChat", type: "Component", desc: "Embedded chat component" },
    { name: "AiAssistChatWidget", type: "Component", desc: "Floating widget component" },
    { name: "AiAssistThemeProvider", type: "Provider", desc: "Theme context provider" },
    { name: "AiAssistAPI", type: "Class", desc: "Direct API access" },
    { name: "useAiAssistTheme", type: "Hook", desc: "Access theme from context" },
    { name: "useThrottle", type: "Hook", desc: "Throttle utility hook" },
    { name: "normalizeRole", type: "Util", desc: "Normalize message roles" },
    { name: "DEFAULT_THEME", type: "Const", desc: "Default theme values" },
    { name: "Message", type: "Type", desc: "Message interface" },
    { name: "Mode", type: "Type", desc: "'ai' | 'human'" },
    { name: "AiAssistConfig", type: "Type", desc: "Config interface" },
    { name: "AiAssistTheme", type: "Type", desc: "Theme interface" },
  ]

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-neutral-800">
            <th className="text-left py-3 px-4 text-neutral-400 font-medium">Export</th>
            <th className="text-left py-3 px-4 text-neutral-400 font-medium">Type</th>
            <th className="text-left py-3 px-4 text-neutral-400 font-medium">Description</th>
          </tr>
        </thead>
        <tbody>
          {exports.map((exp) => (
            <tr key={exp.name} className="border-b border-neutral-800/50 hover:bg-neutral-800/30">
              <td className="py-3 px-4">
                <code className="text-purple-400">{exp.name}</code>
              </td>
              <td className="py-3 px-4">
                <span className={cn(
                  "px-2 py-0.5 rounded text-xs",
                  exp.type === "Component" && "bg-blue-500/20 text-blue-400",
                  exp.type === "Provider" && "bg-green-500/20 text-green-400",
                  exp.type === "Class" && "bg-orange-500/20 text-orange-400",
                  exp.type === "Hook" && "bg-pink-500/20 text-pink-400",
                  exp.type === "Util" && "bg-yellow-500/20 text-yellow-400",
                  exp.type === "Const" && "bg-cyan-500/20 text-cyan-400",
                  exp.type === "Type" && "bg-neutral-500/20 text-neutral-400",
                )}>
                  {exp.type}
                </span>
              </td>
              <td className="py-3 px-4 text-neutral-400">{exp.desc}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function SDKTestPage() {
  const [activeSection, setActiveSection] = useState<string | null>("exports")
  const [sharedApiKey, setSharedApiKey] = useState("")
  const [sharedEndpoint, setSharedEndpoint] = useState("https://api.aiassist.net")

  const sections = [
    { id: "exports", title: "Package Exports", icon: Code },
    { id: "api", title: "API Test", icon: Zap },
    { id: "widget", title: "Widget Demo", icon: MessageSquare },
    { id: "embedded", title: "Embedded Chat", icon: Users },
    { id: "themes", title: "Theming", icon: Palette },
  ]

  return (
    <div className="min-h-screen w-full bg-black/[0.96] antialiased bg-grid-white/[0.02] relative overflow-hidden">
      <Spotlight className="-top-40 left-0 md:left-60 md:-top-20" fill="white" />
      
      <div className="relative z-10 max-w-6xl mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400">
            @aiassist-secure/<span className="text-purple-500">react</span>
          </h1>
          <p className="text-xl text-neutral-400 mt-4">
            SDK Integration Test Page
          </p>
          <div className="flex items-center justify-center gap-4 mt-6">
            <span className="px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-sm">
              v1.0.0
            </span>
            <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-400 text-sm">
              Tree-shakeable
            </span>
            <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-400 text-sm">
              TypeScript
            </span>
          </div>
          
          <div className="mt-8">
            <a href="/v2" className="text-neutral-500 hover:text-neutral-300 transition-colors text-sm">
              ← Back to WhiteGlove v2
            </a>
          </div>
        </motion.div>

        <div className="grid md:grid-cols-5 gap-3 mb-8">
          {[
            { icon: MessageSquare, title: "Chat Widget", status: "ready" as const },
            { icon: Users, title: "Embedded Chat", status: "ready" as const },
            { icon: Shield, title: "Shadow Mode", status: "ready" as const },
            { icon: Palette, title: "Theming", status: "ready" as const },
            { icon: Code, title: "TypeScript", status: "ready" as const },
          ].map((feature) => (
            <FeatureCard key={feature.title} {...feature} description="" />
          ))}
        </div>

        <div className="space-y-4">
          {sections.map((section) => (
            <div key={section.id} className="bg-neutral-900/80 border border-neutral-800 rounded-xl overflow-hidden">
              <button
                onClick={() => setActiveSection(activeSection === section.id ? null : section.id)}
                className="w-full px-6 py-4 flex items-center justify-between hover:bg-neutral-800/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <section.icon className="w-5 h-5 text-purple-400" />
                  <span className="font-medium text-white">{section.title}</span>
                </div>
                {activeSection === section.id ? (
                  <ChevronUp className="w-5 h-5 text-neutral-500" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-neutral-500" />
                )}
              </button>
              
              {activeSection === section.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  className="px-6 pb-6 border-t border-neutral-800"
                >
                  <div className="pt-6">
                    {section.id === "exports" && <ExportsTable />}
                    {section.id === "api" && <APITestPanel apiKey={sharedApiKey} setApiKey={setSharedApiKey} endpoint={sharedEndpoint} setEndpoint={setSharedEndpoint} />}
                    {section.id === "widget" && <WidgetDemo apiKey={sharedApiKey} endpoint={sharedEndpoint} />}
                    {section.id === "embedded" && <EmbeddedChatDemo apiKey={sharedApiKey} endpoint={sharedEndpoint} />}
                    {section.id === "themes" && (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {Object.entries(THEMES).map(([name, theme]) => (
                          <ThemePreview key={name} name={name} theme={theme} />
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </div>
          ))}
        </div>

        <footer className="mt-16 text-center">
          <p className="text-neutral-600 text-sm">
            @aiassist-secure/react — MIT License — Interchained LLC
          </p>
        </footer>
      </div>

      <BackgroundBeams className="z-0" />
    </div>
  )
}
