import { Switch, Route } from 'wouter'
import { WhiteGloveProvider } from './context/WhiteGloveProvider'
import { Spotlight } from './components/ui/Spotlight'
import { CommandBar } from './components/CommandBar'
import { HeroSection } from './components/sections/HeroSection'
import { FeaturesSection } from './components/sections/FeaturesSection'
import { HowItWorksSection } from './components/sections/HowItWorksSection'
import { PricingSection } from './components/sections/PricingSection'
import { DeepPricingSection } from './components/sections/DeepPricingSection'
import { DeepTechnicalSection } from './components/sections/DeepTechnicalSection'
import { DeepFAQSection } from './components/sections/DeepFAQSection'
import { AdaptiveSection } from './components/sections/AdaptiveSection'
import { ExitIntentModal } from './components/ExitIntentModal'
import { EngagementTracker } from './components/EngagementTracker'
import V2Page from './pages/V2Page'
import SDKTestPage from './pages/SDKTestPage'
import CoreSDKTestPage from './pages/CoreSDKTestPage'

function V1Page() {
  return (
    <WhiteGloveProvider>
      <EngagementTracker />
      <div className="min-h-screen bg-background relative overflow-hidden">
        <Spotlight className="-top-40 left-0 md:left-60 md:-top-20" fill="rgba(251, 191, 36, 0.15)" />
        
        <ExitIntentModal />
        <CommandBar />
        
        <main className="relative z-10 pb-32 md:pb-24">
          <HeroSection />
          
          <DeepTechnicalSection />
          <DeepPricingSection />
          <DeepFAQSection />
          
          <AdaptiveSection id="features">
            <FeaturesSection />
          </AdaptiveSection>
          <AdaptiveSection id="how-it-works">
            <HowItWorksSection />
          </AdaptiveSection>
          <AdaptiveSection id="pricing">
            <PricingSection />
          </AdaptiveSection>
        </main>
        
        <footer className="relative z-10 border-t border-border/50 py-8 mt-12">
          <div className="container mx-auto px-6 text-center">
            <p className="text-xs text-muted-foreground/50">
              Malachi the AiAS Bot by{' '}
              <a 
                href="https://aiassist.net" 
                target="_blank" 
                rel="noopener noreferrer"
                className="hover:text-muted-foreground transition-colors"
              >
                AiAssist Secure
              </a>
              {' · '}
              <a href="https://github.com/aiassistsecure/Malachi_the_bot" className="hover:text-muted-foreground transition-colors">
                GitHub
              </a>
            </p>
          </div>
        </footer>
      </div>
    </WhiteGloveProvider>
  )
}

export default function App() {
  return (
    <Switch>
      <Route path="/v1" component={V1Page} />
      <Route path="/sdk-test" component={SDKTestPage} />
      <Route path="/core-sdk" component={CoreSDKTestPage} />
      <Route path="/" component={V2Page} />
    </Switch>
  )
}
