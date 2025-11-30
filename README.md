# PeakStride AI: Multi-Agent Triathlon Coaching System

An intelligent, multi-agent AI system providing personalized triathlon coaching through coordinated training and
nutrition guidance. Built with Google's Agent Development Kit (ADK) and powered by Gemini, PeakStride demonstrates how
specialized AI agents can collaborate to deliver expert-level coaching.

-----

## Problem Statement

Triathlon training is inherently complex, requiring athletes to balance three disciplines, nutrition, and recovery.
Current solutions effectively force athletes to choose between **generic, static plans** that ignore individual
biometrics or **expensive personal coaching** ($100-300/mo).

**The Core Challenge:** Creating an assistant that is **personalized, integrated, and accessible.**

We solve this by unifying distinct domains:

* **Data Integration:** Transforming raw data (Strava, wearables) into actionable insights.
* **Contextualization:** Moving beyond generic advice to specific guidance based on age, weight, and fitness level.
* **Holistic Coordination:** Ensuring training load and nutritional fueling are calculated together, not in silos.

-----

## Why Agents?

Traditional monolithic LLM chains struggle to maintain the context required for multi-domain coaching. We utilize a
multi-agent architecture because:

1. **Specialization:** A single LLM cannot be an expert in everything. We decompose the problem into a **Training Agent
   ** (workout logic) and a **Nutrition Agent** (dietary science), improving accuracy and reducing hallucinations.
2. **Hub-and-Spoke Delegation:** The **Orchestrator** acts as a manager. It doesn't need to know *how* to write a plan;
   it simply delegates to the expert, synthesizes the result, and ensures the user gets a coherent answer.
3. **Scalable Tooling:** Agents use tools independently. The **Training Agent** accesses Strava via our custom MCP
   server, while the **Nutrition Agent** accesses the web. This prevents a monolithic dependency graph.
4. **Stateful Reasoning:** By leveraging the ADK's memory management, agents maintain session state (e.g., "The user is
   injured") across interactions, enabling long-term coaching rather than one-off answers.

-----

# PeakStride - Frontend
> Angular web interface for the PeakStride AI triathlon coaching platform. Built with **Angular 21**, **Tailwind CSS**, and **NgRx SignalStore**.

## Tech Stack

| Technology | Purpose |
| :--- | :--- |
| Angular 21 | Framework with Signals and Standalone Components |
| Tailwind CSS 4 | Utility-first styling |
| NgRx SignalStore | State management |
| ngx-markdown | Markdown rendering for AI responses |
| RxJS | Reactive HTTP and async operations |

## Project Structure

```
src/app/
├── guards/
│   └── auth.guard.ts           # Route protection
├── interceptors/
│   └── auth.interceptor.ts     # JWT injection & token refresh
├── pages/
│   ├── landing/                # Login page with Strava OAuth
│   ├── strava-callback/        # OAuth callback handler
│   ├── chats/                  # Chat list with sidebar
│   ├── chat/                   # Individual chat session
│   ├── chats-empty/            # Empty state for no chats
│   └── settings/               # User settings (Gemini API key)
├── services/
│   ├── api.service.ts          # Base API configuration
│   ├── auth.service.ts         # Authentication & token management
│   └── chat.service.ts         # Chat & message operations
├── stores/
│   └── user-profile.store.ts   # User profile state (NgRx SignalStore)
└── types/
    ├── chat.types.ts           # Chat & Message interfaces
    └── user.types.ts           # User & StravaAthlete interfaces
```

## Features

- **Strava OAuth** - Login via Strava with JWT-based session management
- **Token Refresh** - Automatic token refresh on 401 with request retry
- **Chat Interface** - Real-time messaging with AI coaching agents
- **Markdown Rendering** - Rich formatting for AI responses (code, lists, tables)
- **User Profile** - Strava athlete info display with settings management
- **Gemini API Key** - User-configurable AI provider settings

## Getting Started

### Prerequisites

- Node.js 22+
- Running instance of [peak-stride/api](https://github.com/peak-stride/api)

### Installation

```bash
npm install
```

### Development

```bash
npm start
```

Open [http://localhost:4200](http://localhost:4200)

### Build

```bash
npm run build
```

Output: `dist/PeakStride/`
