---
title: Core Features
icon: Sparkles
description: Everything Malachi can do for you
category: Getting Started
order: 2
---

## Multi-Platform Support

Run Malachi on Discord, Telegram, or both simultaneously. Same codebase, unified experience.

> "One bot, all your communities."

---

## Available Commands

| Command | Description | Platform |
|---------|-------------|----------|
| `/ask` | Ask Malachi anything | Discord, Telegram |
| `/imagine` | Generate AI images | Discord, Telegram |
| `/review` | Analyze any website | Discord, Telegram |
| `/deepsearch` | Deep website analysis | Discord, Telegram |
| `/clear` | Clear conversation history | Discord, Telegram |
| `/help` | Show all commands | Discord, Telegram |
| `/info` | Bot information | Discord, Telegram |

---

## Persistent Memory

SQLite-backed conversation history means Malachi remembers context:

### How It Works

1. **Message received** — Malachi stores your question
2. **Context loaded** — Previous conversation is retrieved
3. **Response generated** — AI considers full context
4. **Memory updated** — New exchange is saved

### Benefits

- Reference previous conversations naturally
- No need to repeat context
- Build on past discussions
- Clear history anytime with `/clear`

---

## Website Analysis

The `/review` command gives instant GTM insights on any website:

### What You Get

- **Business Model** — What they're selling and how
- **Target Audience** — Who the site is designed for
- **Tech Stack** — Frameworks, tools, platforms detected
- **SEO Observations** — Meta tags, structure, keywords
- **Recommendations** — Actionable improvement suggestions

### Use Cases

- Competitive research before sales calls
- Lead qualification and preparation
- Market research and positioning
- Identifying partnership opportunities

---

## Deep Search

The `/deepsearch` command crawls multiple pages for comprehensive analysis:

- Follows internal links
- Analyzes content patterns
- Identifies feature sets
- Compares pricing models
- Maps site architecture

Perfect for thorough competitive intelligence.

---

## Image Generation

Create AI images with `/imagine` using Pollinations.ai:

```
/imagine A cyberpunk city at sunset with flying cars
```

### Features

- Fast generation (seconds)
- Free to use (no API key needed)
- Creative and artistic styles
- Perfect for memes, concepts, thumbnails

---

## Management API

Built-in FastAPI server for monitoring and control:

### Endpoints

- `GET /health` — Bot status check
- `GET /stats` — Usage statistics
- `GET /conversations` — View history
- `POST /config` — Update settings

### Security

- Binds to localhost by default
- API key required for network access
- No sensitive data exposed

---

## Easy Configuration

YAML config with environment variable overrides:

```yaml
aiassist:
  api_key: ${AIASSIST_API_KEY}
  model: llama-3.3-70b-versatile

discord:
  enabled: true
  bot_token: ${DISCORD_BOT_TOKEN}

telegram:
  enabled: true
  bot_token: ${TELEGRAM_BOT_TOKEN}
```

Environment variables always take priority — perfect for deployment.
