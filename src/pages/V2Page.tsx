"use client";
import { useMemo, useEffect, useCallback, useState, useRef } from "react";
import { motion } from "framer-motion";
import { Spotlight } from "../components/ui/Spotlight";
import { TextGenerateEffect } from "../components/ui/TextGenerateEffect";
import { BackgroundBeams } from "../components/ui/BackgroundBeams";
import { HoverBorderGradient } from "../components/ui/HoverBorderGradient";
import { Zap, Github } from "lucide-react";
import { FeaturesSection } from "../components/sections/FeaturesSection";
import { HowItWorksSection } from "../components/sections/HowItWorksSection";
import { PricingSection } from "../components/sections/PricingSection";
import {
  WhiteGloveProvider,
  useWhiteGlove,
} from "../context/WhiteGloveProvider";
import { ExitIntentModal } from "../components/ExitIntentModal";
import { EngagementTracker } from "../components/EngagementTracker";
import {
  SpatialProvider,
  SpatialViewport,
  DoorCard,
  useSpatial,
} from "../components/SpatialView";
import { VoiceProvider } from "../context/VoiceProvider";
import { VoiceIndicator } from "../components/VoiceIndicator";
import { VoiceFeedback } from "../components/VoiceFeedback";
import {
  loadContent,
  groupByCategory,
  findContentByQuery,
  findContentBySlug,
  ContentItem,
} from "../lib/content";
import { detectVoiceIntent } from "../lib/aiasClient";
import malachiLogo from "/malachi-logo.png";
import { MalachiChat } from "../components/MalachiChat";

function SpatialCommandBar({ content }: { content: ContentItem[] }) {
  const { enterRoom, currentView, exitRoom } = useSpatial();
  const { state, sendCommand, trackEvent } = useWhiteGlove();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // ⌘K or Ctrl+K
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsOpen(true);
        trackEvent({ type: "click", target: "command-bar" });
      }
      // "/" key (when not typing in an input)
      if (
        e.key === "/" &&
        !isOpen &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        e.preventDefault();
        setIsOpen(true);
        trackEvent({ type: "click", target: "command-bar" });
      }
      if (e.key === "Escape") {
        if (isOpen) {
          setIsOpen(false);
          setAiResponse(null);
        } else if (currentView === "content") {
          exitRoom();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, currentView, exitRoom, trackEvent]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    // First try exact/simple matching
    const match = findContentByQuery(content, input);
    if (match) {
      enterRoom(match);
      setIsOpen(false);
      setInput("");
      setAiResponse(null);
      return;
    }

    // Use LLM intent detection for fuzzy matching
    try {
      const contentInfo = content.map((c) => ({
        slug: c.slug,
        title: c.title,
        description: c.description,
        body: c.content,
      }));

      const result = await detectVoiceIntent(input, contentInfo);

      if (result.targetSlug) {
        const targetContent = findContentBySlug(content, result.targetSlug);
        if (targetContent) {
          setAiResponse(result.spokenResponse);
          setTimeout(() => {
            enterRoom(targetContent);
            setIsOpen(false);
            setInput("");
            setAiResponse(null);
          }, 500);
          return;
        }
      }

      // Show AI response even if no navigation
      if (result.spokenResponse) {
        setAiResponse(result.spokenResponse);
      }
    } catch (err) {
      console.warn("LLM intent detection failed:", err);
      setAiResponse("I couldn't understand that. Try 'pricing' or 'features'.");
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-50 px-4 py-2 bg-neutral-900/90 backdrop-blur-sm border border-neutral-700 rounded-full text-sm text-neutral-400 hover:text-white hover:border-neutral-500 transition-all shadow-lg"
      >
        <kbd className="px-1.5 py-0.5 bg-neutral-800 rounded text-xs">/</kbd>
        <span className="hidden md:inline"> to navigate</span>
      </button>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh]"
      onClick={() => setIsOpen(false)}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: -20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-lg mx-4 bg-neutral-900 border border-neutral-700 rounded-xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <form onSubmit={handleSubmit}>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Where do you want to go? Try 'pricing' or 'architecture'..."
            className="w-full px-4 py-4 bg-transparent text-white placeholder-neutral-500 text-lg focus:outline-none"
          />
        </form>
        {state.isLoading ? (
          <div className="border-t border-neutral-800 p-4 flex items-center gap-3">
            <div className="w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-neutral-400">AI is thinking...</span>
          </div>
        ) : aiResponse ? (
          <div className="border-t border-neutral-800 p-4">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
                <Zap className="w-3 h-3 text-white" />
              </div>
              <div>
                <p className="text-sm text-neutral-300">{aiResponse}</p>
                <p className="text-xs text-neutral-500 mt-2">
                  AI couldn't find a matching page. Try a different query.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="border-t border-neutral-800 p-2 max-h-64 overflow-y-auto">
            {content
              .filter(
                (c) =>
                  !input ||
                  c.title.toLowerCase().includes(input.toLowerCase()) ||
                  c.description.toLowerCase().includes(input.toLowerCase()),
              )
              .map((item) => {
                const Icon = item.iconComponent;
                return (
                  <button
                    key={item.slug}
                    onClick={() => {
                      enterRoom(item);
                      setIsOpen(false);
                      setInput("");
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-neutral-800 text-left transition-colors"
                  >
                    <Icon className="w-4 h-4 text-purple-400" />
                    <div>
                      <div className="text-sm text-white">{item.title}</div>
                      <div className="text-xs text-neutral-500">
                        {item.description}
                      </div>
                    </div>
                  </button>
                );
              })}
          </div>
        )}
        <div className="border-t border-neutral-800 px-4 py-2 flex items-center justify-between text-xs text-neutral-500">
          <span>AI-powered navigation</span>
          <span>
            <kbd className="px-1 bg-neutral-800 rounded">esc</kbd> to close
          </span>
        </div>
      </motion.div>
    </div>
  );
}

function DirectoryView() {
  const content = useMemo(() => loadContent(), []);
  const categories = useMemo(() => groupByCategory(content), [content]);

  return (
    <div className="min-h-screen w-full bg-black/[0.96] antialiased bg-grid-white/[0.02] relative overflow-hidden">
      <Spotlight
        className="-top-40 left-0 md:left-60 md:-top-20"
        fill="white"
      />

      <section className="relative z-10 pt-16 md:pt-20 pb-4 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <motion.img
              src={malachiLogo}
              alt="Malachi Logo"
              className="w-32 h-32 md:w-48 md:h-48 mx-auto mb-6 animate-float"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
            />
            <h1 className="text-4xl md:text-7xl font-bold text-center bg-clip-text text-transparent bg-[length:200%_auto] animate-rainbow-text bg-gradient-to-r from-red-500 via-yellow-500 via-green-500 via-cyan-500 via-blue-500 via-purple-500 to-red-500" style={{ fontFamily: "'Cinzel Decorative', serif" }}>
              Malachi
            </h1>
          </motion.div>
        </div>
      </section>

      {/* Chat with Malachi - Hero Section */}
      <MalachiChat />

      <section className="relative z-10 py-8 md:py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-2 gap-6 md:gap-8">
            {categories.map((category, catIndex) => (
              <motion.div
                key={category.name}
                initial={{ opacity: 0, x: catIndex === 0 ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + catIndex * 0.1 }}
              >
                <div className="mb-4">
                  <h2 className="text-xs tracking-[0.2em] uppercase text-neutral-500 font-medium">
                    {category.name}
                  </h2>
                  <div className="h-px bg-gradient-to-r from-purple-500/30 to-transparent mt-2" />
                </div>

                <div className="space-y-2">
                  {category.items.map((item, i) => (
                    <DoorCard
                      key={item.slug}
                      content={item}
                      index={catIndex * 3 + i}
                    />
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="relative z-10 py-8 px-4"
      >
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-sm text-neutral-600">
            Press{" "}
            <kbd className="px-2 py-0.5 bg-neutral-800 rounded text-neutral-400 text-xs">
              /
            </kbd>{" "}
            or tap the command button to navigate
          </p>
        </div>
      </motion.div>

      {/* Features Section */}
      <div className="relative z-10">
        <FeaturesSection />
      </div>

      {/* How It Works Section */}
      <div className="relative z-10">
        <HowItWorksSection />
      </div>

      {/* Pricing Section */}
      <div className="relative z-10">
        <PricingSection />
      </div>

      {/* About the Author Section */}
      <motion.section
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2 }}
        className="relative z-10 py-12 md:py-16 px-4"
      >
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <motion.img
              src="/aias-logo.png"
              alt="AiAssist Secure Logo"
              className="w-40 h-40 md:w-56 md:h-56 mx-auto mb-6"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
            />
            <span className="text-xs tracking-[0.3em] uppercase text-purple-400 font-medium">
              Powered By
            </span>
            <h2 className="text-2xl md:text-3xl font-bold text-white mt-3">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                AiAssist Secure
              </span>{" "}
              by INTERCHAINED LLC
            </h2>
            <p className="text-xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-pink-300 mt-4">
              One Platform. Unlimited Power.
            </p>
            <p className="text-neutral-400 mt-4 max-w-2xl mx-auto leading-relaxed">
              Malachi is built on top of AiAssist Secure, a security-first AI
              orchestration platform. Deploy your own AI assistant with full
              data control using our BYOK infrastructure.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <a
              href="/sdk-test"
              className="group block p-6 rounded-2xl bg-gradient-to-br from-purple-500/10 to-pink-500/5 border border-purple-500/20 hover:border-purple-500/40 transition-all hover:shadow-lg hover:shadow-purple-500/10"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                  <Zap className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white group-hover:text-purple-300 transition-colors">
                    React SDK Demo
                  </h3>
                  <span className="text-xs text-purple-400">
                    @aiassist-secure/react
                  </span>
                </div>
              </div>
              <p className="text-sm text-neutral-400 leading-relaxed">
                Pre-built React components for AI chat interfaces. Includes
                theme provider, real-time streaming, workspace management, and
                lead capture widgets. Perfect for rapid prototyping and
                production apps.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="px-2 py-1 text-xs bg-neutral-800 text-neutral-400 rounded">
                  React Hooks
                </span>
                <span className="px-2 py-1 text-xs bg-neutral-800 text-neutral-400 rounded">
                  Streaming
                </span>
                <span className="px-2 py-1 text-xs bg-neutral-800 text-neutral-400 rounded">
                  TypeScript
                </span>
              </div>
            </a>

            <a
              href="/core-sdk"
              className="group block p-6 rounded-2xl bg-gradient-to-br from-blue-500/10 to-cyan-500/5 border border-blue-500/20 hover:border-blue-500/40 transition-all hover:shadow-lg hover:shadow-blue-500/10"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-blue-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white group-hover:text-blue-300 transition-colors">
                    Core SDK Playground
                  </h3>
                  <span className="text-xs text-blue-400">
                    @aiassist-secure/core
                  </span>
                </div>
              </div>
              <p className="text-sm text-neutral-400 leading-relaxed">
                Framework-agnostic API client for any JavaScript environment.
                OpenAI-compatible format, multi-provider routing, automatic
                failover, and full workspace API access. Works in Node.js,
                browser, and edge.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="px-2 py-1 text-xs bg-neutral-800 text-neutral-400 rounded">
                  OpenAI Compatible
                </span>
                <span className="px-2 py-1 text-xs bg-neutral-800 text-neutral-400 rounded">
                  Multi-Provider
                </span>
                <span className="px-2 py-1 text-xs bg-neutral-800 text-neutral-400 rounded">
                  BYOK
                </span>
              </div>
            </a>
          </div>

          <div className="mt-10 text-center">
            <a
              href="https://aiassist.net"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-medium rounded-xl transition-all hover:shadow-lg hover:shadow-purple-500/25"
            >
              Get Started with AiAS
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M14 5l7 7m0 0l-7 7m7-7H3"
                />
              </svg>
            </a>
            <p className="text-xs text-neutral-600 mt-3">
              Free tier available — no credit card required
            </p>
          </div>
        </div>
      </motion.section>

      <footer className="relative z-10 py-8 px-4 border-t border-neutral-800 mt-8">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-neutral-500 text-sm">
            Malachi the AiAS Bot. Powered by{" "}
            <a
              href="https://aiassist.net"
              className="text-yellow-400 hover:text-yellow-300"
            >
              AiAssist Secure
            </a>
          </p>
          <div className="mt-2 flex items-center justify-center gap-4 text-xs text-neutral-600">
            <a
              href="https://github.com/aiassistsecure/Malachi_the_bot"
              className="hover:text-neutral-400 transition-colors"
            >
              GitHub
            </a>
            <a
              href="/sdk-test"
              className="hover:text-neutral-400 transition-colors"
            >
              React SDK
            </a>
            <a
              href="/core-sdk"
              className="hover:text-neutral-400 transition-colors"
            >
              Core SDK
            </a>
          </div>
        </div>
      </footer>

      <BackgroundBeams className="z-0" />
    </div>
  );
}

function VoiceEnabledContent({ content }: { content: ContentItem[] }) {
  const { enterRoom } = useSpatial();
  const { sendCommand } = useWhiteGlove();

  const handleVoiceCommand = useCallback(
    async (command: string, speak: (text: string) => Promise<void>) => {
      console.log("[Voice] Command received:", command);

      const quickMatch = findContentByQuery(content, command);
      if (quickMatch) {
        enterRoom(quickMatch);
        speak(`Opening ${quickMatch.title}`);
        return;
      }

      const contentInfo = content.map((c) => ({
        slug: c.slug,
        title: c.title,
        description: c.description,
        body: c.content,
      }));

      const result = await detectVoiceIntent(command, contentInfo);

      speak(result.spokenResponse);

      if (result.targetSlug) {
        const targetContent = findContentBySlug(content, result.targetSlug);
        if (targetContent) {
          enterRoom(targetContent);
        }
      }
    },
    [content, enterRoom],
  );

  return (
    <VoiceProvider onCommand={handleVoiceCommand}>
      <VoiceFeedback />
      <ExitIntentModal />
      <SpatialCommandBar content={content} />
      <VoiceIndicator />
      <SpatialViewport directory={<DirectoryView />} />
    </VoiceProvider>
  );
}

function V2Content() {
  const content = useMemo(() => loadContent(), []);

  return (
    <SpatialProvider content={content}>
      <VoiceEnabledContent content={content} />
    </SpatialProvider>
  );
}

export default function V2Page() {
  return (
    <WhiteGloveProvider>
      <EngagementTracker />
      <V2Content />
    </WhiteGloveProvider>
  );
}
