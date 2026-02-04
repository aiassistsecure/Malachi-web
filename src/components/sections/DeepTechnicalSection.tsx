import { DeepSection } from './DeepSection'

export function DeepTechnicalSection() {
  return (
    <DeepSection id="deep-technical" className="border-t border-border">
      <div className="container mx-auto px-4 md:px-6">
        <h3 className="text-2xl md:text-3xl font-bold mb-6 md:mb-8 text-center">
          AiAS Technical Architecture
        </h3>
        
        <div className="max-w-4xl mx-auto space-y-4 md:space-y-8">
          <div className="glass rounded-xl p-4 md:p-6">
            <h4 className="font-semibold mb-3 md:mb-4 text-sm md:text-base">BYOK Control Plane Architecture</h4>
            <pre className="bg-background/50 rounded-lg p-3 md:p-4 text-[10px] md:text-sm overflow-x-auto">
{`┌─────────────────────────────────────────────────┐
│  Your Application                               │
│  - WhiteGlove, Chat UI, API Client, etc.        │
└───────────────────────┬─────────────────────────┘
                        ▼
┌─────────────────────────────────────────────────┐
│  AiAS Control Plane                             │
│  - OpenAI-compatible API gateway                │
│  - Key vault (encrypted, rotatable)             │
│  - Provider routing & failover                  │
│  - Usage metering & analytics                   │
└───────────────────────┬─────────────────────────┘
                        ▼
┌─────────────────────────────────────────────────┐
│  LLM Providers (YOUR keys, YOUR accounts)       │
│  - OpenAI, Anthropic, Groq, Mistral             │
│  - Self-hosted: Ollama, vLLM, LocalAI           │
│  - You pay providers directly                   │
└─────────────────────────────────────────────────┘`}
            </pre>
          </div>
          
          <div className="glass rounded-xl p-6">
            <h4 className="font-semibold mb-4">Supported Providers</h4>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div>
                <code className="text-purple-400">OpenAI</code>
                <p className="text-muted-foreground">GPT-4o, GPT-4 Turbo, GPT-3.5</p>
              </div>
              <div>
                <code className="text-purple-400">Anthropic</code>
                <p className="text-muted-foreground">Claude 3.5 Sonnet, Claude 3 Opus</p>
              </div>
              <div>
                <code className="text-purple-400">Groq</code>
                <p className="text-muted-foreground">Llama 3.3 70B, Mixtral 8x7B</p>
              </div>
              <div>
                <code className="text-purple-400">Mistral</code>
                <p className="text-muted-foreground">Mistral Large, Mistral Medium</p>
              </div>
              <div>
                <code className="text-purple-400">Google</code>
                <p className="text-muted-foreground">Gemini Pro, Gemini Flash</p>
              </div>
              <div>
                <code className="text-purple-400">Self-Hosted</code>
                <p className="text-muted-foreground">Ollama, vLLM, LocalAI, TGI</p>
              </div>
            </div>
          </div>
          
          <div className="glass rounded-xl p-6">
            <h4 className="font-semibold mb-4">API Compatibility</h4>
            <pre className="bg-background/50 rounded-lg p-4 text-sm overflow-x-auto">
{`// Drop-in replacement for OpenAI SDK
import OpenAI from 'openai'

const client = new OpenAI({
  apiKey: 'aai_your_key',  // Your AiAS API key
  baseURL: 'https://aiassist.net/api/v1'
})

// Works with any OpenAI-compatible code
const response = await client.chat.completions.create({
  model: 'llama-3.3-70b-versatile',  // Routes to your Groq key
  messages: [{ role: 'user', content: 'Hello' }]
})`}
            </pre>
          </div>
        </div>
      </div>
    </DeepSection>
  )
}
