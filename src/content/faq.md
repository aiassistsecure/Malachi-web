---
title: FAQ
icon: HelpCircle
description: Common questions about Malachi
category: Business
order: 6
---

## General Questions

### What is Malachi?

Malachi is an open-source AI assistant bot for Discord and Telegram. It uses AiAssist Secure as its AI backend to provide intelligent conversations, website analysis, and image generation.

### Why use Malachi instead of other bots?

- **Open source** — Full control, fork and modify freely
- **Persistent memory** — Remembers conversation context
- **Website analysis** — Built-in /review and /deepsearch commands
- **Multi-platform** — Same bot on Discord and Telegram
- **Self-hosted** — Your data stays on your infrastructure

---

## Setup

### How do I get started?

1. Clone the repo: `git clone https://github.com/aiassistsecure/Malachi_the_bot.git`
2. Install dependencies: `pip install -r requirements.txt`
3. Copy config: `cp config.example.yaml config.yaml`
4. Add your API keys to config or environment
5. Run: `python main.py serve`

### What API keys do I need?

- **AiAssist API key** — Required for AI features (get free at aiassist.net)
- **Discord bot token** — If using Discord (create at discord.com/developers)
- **Telegram bot token** — If using Telegram (get from @BotFather)

### Can I run both Discord and Telegram?

Yes! Set `enabled: true` for both platforms in config.yaml. They run simultaneously.

---

## Features

### How does memory work?

Malachi stores conversations in a local SQLite database. Each user has their own conversation history that provides context for AI responses. Use `/clear` to reset your history.

### What does /review do?

The `/review` command analyzes any website and returns:

- Business model assessment
- Target audience identification
- Tech stack detection
- SEO observations
- Improvement recommendations

Great for competitive research and lead preparation.

### What does /deepsearch do?

Like `/review` but more thorough. It crawls multiple pages on the site to give deeper insights about:

- Content strategy
- Feature comparisons
- Pricing models
- Site architecture

### How does image generation work?

The `/imagine` command uses Pollinations.ai (free, no API key needed) to generate images from text descriptions.

```
/imagine A robot and human shaking hands, digital art style
```

---

## Technical

### What AI models does Malachi use?

By default, Malachi uses Llama 3.3 70B on Groq (fast and affordable). You can configure any model supported by AiAssist:

- OpenAI (GPT-4o, GPT-4 Turbo)
- Anthropic (Claude 3.5 Sonnet, Opus)
- Groq (Llama, Mixtral)
- Google (Gemini)
- Self-hosted (Ollama, vLLM)

### Where is my data stored?

All conversation data is stored locally in SQLite on your server. Nothing is sent to external services except:

- AI requests to AiAssist API
- Website content when using /review or /deepsearch
- Image generation requests to Pollinations.ai

### Can I self-host everything?

Yes. Point Malachi at a self-hosted LLM (Ollama, vLLM) through AiAssist, or modify the code to call your model directly.

---

## Deployment

### Where can I host Malachi?

Anywhere that runs Python:

- Any VPS (DigitalOcean, Linode, Hetzner)
- Cloud platforms (AWS, GCP, Azure)
- Container platforms (Docker, Kubernetes)
- Your own server
- Replit (for testing)

### How much server resources does it need?

Malachi is lightweight:

- **RAM**: 256MB minimum, 512MB recommended
- **CPU**: 1 core is sufficient
- **Storage**: ~100MB plus conversation history
- **Network**: Outbound access to APIs

### Can I run multiple instances?

Yes, but be careful with Telegram — only one instance can poll at a time. For scaling, use webhooks instead of polling.

---

## Support

### Where can I get help?

- **GitHub Issues** — Bug reports and feature requests
- **GitHub Discussions** — General questions
- **Source Code** — It's all there, read and learn

### Is commercial use allowed?

Yes. MIT license means you can use, modify, and distribute Malachi for any purpose, including commercial.
