import { motion, AnimatePresence } from 'framer-motion'
import { useWhiteGlove } from '../context/WhiteGloveProvider'
import { cn } from '../lib/utils'

export function DebugPanel() {
  const { state, dispatch } = useWhiteGlove()

  if (!state.debugMode) {
    return (
      <button
        onClick={() => dispatch({ type: 'TOGGLE_DEBUG' })}
        className="fixed bottom-6 right-6 z-50 p-3 glass rounded-full hover:bg-white/10 transition-colors"
        title="Toggle Debug Panel"
      >
        🔧
      </button>
    )
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, x: 300 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 300 }}
        className="fixed top-20 right-4 z-50 w-80 glass rounded-xl p-4 max-h-[80vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-foreground">WhiteGlove Debug</h3>
          <button
            onClick={() => dispatch({ type: 'TOGGLE_DEBUG' })}
            className="text-muted-foreground hover:text-foreground"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4 text-sm">
          <Section title="Page State">
            <div className="space-y-1 text-muted-foreground">
              <p>Scroll: {(state.pageState.scrollPosition * 100).toFixed(0)}%</p>
              <p>Time: {Math.floor(state.pageState.timeOnPage / 1000)}s</p>
              <p>Interactions: {state.interactionCount}</p>
              <p>Persona: {state.pageState.activePersona || 'none'}</p>
            </div>
          </Section>

          {state.aiReasoning && (
            <Section title="AI Reasoning">
              <p className="text-muted-foreground italic">"{state.aiReasoning}"</p>
            </Section>
          )}

          <Section title="Active Mutations">
            {Object.keys(state.mutations).length > 0 ? (
              <pre className="text-xs text-muted-foreground overflow-x-auto">
                {JSON.stringify(state.mutations, null, 2)}
              </pre>
            ) : (
              <p className="text-muted-foreground">No active mutations</p>
            )}
          </Section>

          <Section title="Recent Events">
            <div className="space-y-1 max-h-40 overflow-y-auto">
              {state.events.slice(-10).reverse().map((event, i) => (
                <div key={i} className="text-xs text-muted-foreground">
                  <span className="text-primary">{event.type}</span>
                  {event.target && <span> → {event.target}</span>}
                  {event.command && <span> "{event.command}"</span>}
                </div>
              ))}
              {state.events.length === 0 && (
                <p className="text-muted-foreground">No events yet</p>
              )}
            </div>
          </Section>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="text-xs font-medium text-foreground mb-2 uppercase tracking-wider">{title}</h4>
      {children}
    </div>
  )
}
