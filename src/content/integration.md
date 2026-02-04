---
title: Quick Start
icon: Wrench
description: Get Malachi running in 5 minutes
category: Getting Started
order: 0
---

## Get Started in 5 Minutes

From zero to AI assistant in your chat platform.

---

## Prerequisites

Before you begin, you'll need:

- **Python 3.11+** — Malachi runs on Python
- **AiAssist API Key** — Get free at [aiassist.net](https://aiassist.net)
- **Bot Token** — Discord and/or Telegram bot credentials

---

## Step 1: Clone the Repository

```bash
git clone https://github.com/aiassistsecure/Malachi_the_bot.git
cd Malachi_the_bot
```

---

## Step 2: Install Dependencies

```bash
pip install -r requirements.txt
```

This installs:
- `discord.py` — Discord bot framework
- `python-telegram-bot` — Telegram bot framework
- `aiohttp` — Async HTTP for API calls
- `fastapi` — Management API
- `pyyaml` — Configuration parsing

---

## Step 3: Configure

Copy the example config:

```bash
cp config.example.yaml config.yaml
```

Edit `config.yaml` with your credentials:

```yaml
aiassist:
  api_key: "aai_your_key_here"
  model: "llama-3.3-70b-versatile"

discord:
  enabled: true
  bot_token: "your_discord_bot_token"

telegram:
  enabled: false
  bot_token: ""
```

Or use environment variables (recommended for production):

```bash
export AIASSIST_API_KEY="aai_your_key"
export DISCORD_BOT_TOKEN="your_token"
export TELEGRAM_BOT_TOKEN="your_token"
```

---

## Step 4: Run Malachi

```bash
python main.py serve
```

You should see:

```
╔═══════════════════════════════════════════════════════════╗
║     __  ___      __           __    _                     ║
║    /  |/  /___ _/ /___ ______/ /_  (_)                    ║
║   / /|_/ / __ `/ / __ `/ ___/ __ \/ /                     ║
║  / /  / / /_/ / / /_/ / /__/ / / / /                      ║
║ /_/  /_/\__,_/_/\__,_/\___/_/ /_/_/                       ║
║                                                           ║
║        Personal AI Assistant · AiAS Bot                   ║
╚═══════════════════════════════════════════════════════════╝

[INFO] Discord bot connected
[INFO] Management API running on http://127.0.0.1:8080
```

---

## Step 5: Test It Out

In Discord or Telegram, try these commands:

| Command | What it does |
|---------|--------------|
| `/ask Hello!` | Chat with Malachi |
| `/imagine A sunset over mountains` | Generate an image |
| `/review https://example.com` | Analyze a website |
| `/help` | Show all commands |

---

## Getting Bot Tokens

### Discord

1. Go to [discord.com/developers/applications](https://discord.com/developers/applications)
2. Click **New Application** → Name it
3. Go to **Bot** → Click **Add Bot**
4. Copy the token
5. Enable **Message Content Intent** under Privileged Intents
6. Use OAuth2 URL Generator to invite to your server

### Telegram

1. Open Telegram and message [@BotFather](https://t.me/botfather)
2. Send `/newbot` and follow prompts
3. Copy the token BotFather gives you

---

## Next Steps

- [Core Features](/features) — What Malachi can do
- [Architecture](/architecture) — How it works
- [FAQ](/faq) — Common questions
