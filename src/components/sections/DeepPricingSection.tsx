import { DeepSection } from './DeepSection'

export function DeepPricingSection() {
  return (
    <DeepSection id="deep-pricing" className="border-t border-border">
      <div className="container mx-auto px-4 md:px-6">
        <h3 className="text-2xl md:text-3xl font-bold mb-6 md:mb-8 text-center">
          AiAS Pricing — BYOK Control Plane
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 max-w-5xl mx-auto mb-8 md:mb-12">
          <div className="glass rounded-xl p-6">
            <h4 className="font-semibold mb-3">Your Keys, Your Costs</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Use your own OpenAI key</li>
              <li>Use your own Anthropic key</li>
              <li>Use your own Groq key</li>
              <li>Pay providers directly</li>
            </ul>
          </div>
          
          <div className="glass rounded-xl p-6">
            <h4 className="font-semibold mb-3">Control Plane Tiers</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Free: 1 workspace, 1 key</li>
              <li>Pro: Unlimited workspaces</li>
              <li>Team: Multi-user, audit logs</li>
              <li>Enterprise: SSO, SLA, support</li>
            </ul>
          </div>
          
          <div className="glass rounded-xl p-6">
            <h4 className="font-semibold mb-3">What AiAS Provides</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Unified API gateway</li>
              <li>Key rotation & vault</li>
              <li>Usage analytics</li>
              <li>Provider failover</li>
            </ul>
          </div>
        </div>
        
        <div className="glass rounded-xl p-8 max-w-3xl mx-auto">
          <h4 className="font-semibold mb-4">How BYOK Works</h4>
          <div className="space-y-4 text-sm">
            <div>
              <p className="font-medium">Do you store my API keys?</p>
              <p className="text-muted-foreground">Keys are encrypted at rest and never logged. You can rotate or revoke them anytime from your dashboard.</p>
            </div>
            <div>
              <p className="font-medium">Do you mark up LLM costs?</p>
              <p className="text-muted-foreground">No. You pay providers directly at their rates. AiAS charges only for the control plane, not inference.</p>
            </div>
            <div>
              <p className="font-medium">Can I switch providers instantly?</p>
              <p className="text-muted-foreground">Yes. Change your default provider in settings. Your application code stays the same — AiAS handles the routing.</p>
            </div>
          </div>
        </div>
      </div>
    </DeepSection>
  )
}
