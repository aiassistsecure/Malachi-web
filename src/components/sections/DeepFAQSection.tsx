import { DeepSection } from './DeepSection'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const faqs = [
  {
    q: "What is BYOK (Bring Your Own Key)?",
    a: "BYOK means you use your own API keys from providers like OpenAI, Anthropic, and Groq. AiAS never touches your inference costs — you pay providers directly at their rates."
  },
  {
    q: "Why use AiAS instead of calling providers directly?",
    a: "AiAS gives you a unified API, key vault, usage analytics, provider failover, and team management. Switch between GPT-4 and Claude without changing code."
  },
  {
    q: "How are my API keys protected?",
    a: "Keys are encrypted at rest using AES-256. They're never logged, never exposed in responses, and you can rotate or revoke them instantly from your dashboard."
  },
  {
    q: "Does AiAS add latency?",
    a: "Minimal. AiAS adds ~20-50ms for routing. We run on edge infrastructure close to major LLM provider regions."
  },
  {
    q: "Can I use self-hosted models?",
    a: "Yes. Add your Ollama, vLLM, or LocalAI endpoint as a custom provider. AiAS routes to it like any other provider."
  },
  {
    q: "What happens if a provider goes down?",
    a: "Configure automatic failover. If OpenAI is slow, AiAS can route to your Groq key instead. You set the rules."
  },
  {
    q: "How does billing work?",
    a: "AiAS charges for the control plane (workspaces, team seats, features). LLM inference costs go directly to your provider accounts."
  },
  {
    q: "Is there an API rate limit?",
    a: "AiAS doesn't impose limits beyond your provider's limits. We meter usage for analytics but don't throttle your requests."
  }
]

function FAQItem({ q, a }: { q: string; a: string }) {
  const [isOpen, setIsOpen] = useState(false)
  
  return (
    <div className="border-b border-border">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full py-4 flex justify-between items-center text-left"
      >
        <span className="font-medium">{q}</span>
        <span className="text-muted-foreground ml-4">
          {isOpen ? '−' : '+'}
        </span>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <p className="pb-4 text-muted-foreground text-sm">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function DeepFAQSection() {
  return (
    <DeepSection id="deep-faq" className="border-t border-border">
      <div className="container mx-auto px-4 md:px-6">
        <h3 className="text-2xl md:text-3xl font-bold mb-6 md:mb-8 text-center">
          Frequently Asked Questions
        </h3>
        
        <div className="max-w-3xl mx-auto glass rounded-xl p-4 md:p-6">
          {faqs.map((faq, i) => (
            <FAQItem key={i} q={faq.q} a={faq.a} />
          ))}
        </div>
      </div>
    </DeepSection>
  )
}
