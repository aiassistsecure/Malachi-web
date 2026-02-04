---
title: System Architecture
icon: Blocks
description: How Malachi works under the hood
category: Getting Started
order: 1
---

## Platform Overview

Malachi is a **modular AI bot framework** — clean Python architecture designed for extensibility across Discord, Telegram, and future platforms.

> "Your assistant, your infrastructure, your data."

---

## System Diagram

```
┌─────────────────────────────────────────────────┐
│  Chat Platforms                                 │
│  Discord • Telegram • (Future: Slack, etc.)    │
└───────────────────────┬─────────────────────────┘
                        ▼
┌─────────────────────────────────────────────────┐
│  Malachi Bot Engine                             │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐  │
│  │ Platform   │ │   Core     │ │  Memory    │  │
│  │ Handlers   │ │  Engine    │ │  (SQLite)  │  │
│  └────────────┘ └────────────┘ └────────────┘  │
└───────────────────────┬─────────────────────────┘
                        ▼
┌─────────────────────────────────────────────────┐
│  AiAssist Secure API                            │
│  Multi-model • BYOK • Analytics • Failover      │
└─────────────────────────────────────────────────┘
```

---

## Core Components

### Platform Handlers

Modular adapters for each chat platform. Each implements a common interface:

```python
class PlatformHandler:
    async def start(self): ...
    async def stop(self): ...
    async def send_message(self, chat_id, text): ...
```

Adding a new platform = one new file, implement the interface, register in main.

### Bot Engine

The brain that coordinates everything:

- Routes messages to appropriate handlers
- Manages conversation context and memory
- Coordinates web extraction for /review and /deepsearch
- Handles command parsing and execution

### Memory Layer

SQLite-backed persistence:

- Conversation history per user
- User preferences and settings
- No external database required
- Easy backup and migration

---

## Command Flow

```
User: /ask What is Python?
        ↓
Platform Handler (Discord/Telegram)
        ↓
Bot Engine → Parse Command
        ↓
Memory Layer → Load Context
        ↓
AiAssist API → Generate Response
        ↓
Memory Layer → Save Response
        ↓
Platform Handler → Send Reply
        ↓
User: Receives answer
```

---

## Security Model

| Feature | Implementation |
|---------|---------------|
| **API Binding** | Localhost by default (127.0.0.1) |
| **Network Access** | Requires API key auth |
| **Data Storage** | Local SQLite, your control |
| **API Keys** | Environment variables, never logged |
| **BYOK** | Use your own AiAssist API key |

---

## Extending Malachi

### Add a New Platform

1. Create `src/platforms/slack.py`
2. Implement `PlatformHandler` interface
3. Register in `main.py`
4. Add config section to `config.yaml`

### Add a New Command

1. Add command handler in `engine.py`
2. Parse command in platform handlers
3. Update `/help` output

### Customize AI Behavior

Configure through AiAssist directives or modify the system prompt in `engine.py`.
