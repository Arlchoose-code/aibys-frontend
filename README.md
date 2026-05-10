# Aibys — Frontend
<img width="1920" height="1022" alt="Screenshot (1007)" src="https://github.com/user-attachments/assets/e13fe9f3-b656-4f74-a7d7-e91396ae329f" />


> AI chat platform frontend built with Next.js 16, React 19, and TypeScript.

Part of the **Aibys** ecosystem — a production-ready AI chat platform with multi-model support, streaming responses, file uploads, web search, and a full admin dashboard.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **UI:** React 19, Tailwind CSS v4, shadcn/ui
- **Language:** TypeScript
- **HTTP:** Axios
- **Markdown:** react-markdown, rehype-highlight, remark-gfm
- **Notifications:** react-hot-toast
- **Auth:** JWT via cookie (js-cookie)

---

## Features

### Chat
- Real-time streaming chat with SSE
- Thought panel — displays model reasoning process
- Multi-model support with switchable AI personas
- File & image uploads (up to 10 images, 5 documents per message)
- Web search with source cards display
- Tool toggles (web search, etc.)
- Regenerate last response
- Message branching

### Sessions
- Session history with sidebar navigation
- Share session via public link
- Export chat (PDF / text)
- Guest sessions (no login required, limited quota)

### Admin Dashboard
- Model management (add, edit, activate/deactivate)
- Persona management
- User management
- API key management
- Usage statistics

### Auth
- Login & register
- JWT with refresh token
- Settings modal (profile, preferences)

---

## Project Structure

```
app/
├── page.tsx              → Landing / redirect
├── chat/                 → Main chat interface
├── auth/                 → Login & register pages
├── admin/                → Admin dashboard
├── share/                → Public shared session view
├── privacy/ & terms/     → Static pages
components/
├── chat/
│   ├── ChatWindow.tsx    → Main chat container
│   ├── MessageBubble.tsx → Message rendering (markdown, code, files)
│   ├── InputBar.tsx      → Message input with file upload
│   ├── ThoughtPanel.tsx  → Model reasoning display
│   ├── ShareModal.tsx    → Session share dialog
│   ├── SourceCards.tsx   → Web search source display
│   ├── FileUpload.tsx    → File & image upload handler
│   └── ToolToggle.tsx    → Toggle tools (search, etc.)
├── admin/
│   ├── ModelCard.tsx
│   ├── PersonaCard.tsx
│   ├── Sidebar.tsx
│   └── StatsCard.tsx
├── auth/
│   ├── LoginForm.tsx
│   └── RegisterForm.tsx
└── settings/
    └── SettingsModal.tsx
lib/
├── api.ts                → Axios instance & API calls
├── auth.ts               → Auth helpers
├── stream.ts             → SSE streaming handler
├── files.ts              → File handling utilities
└── server.ts             → Server-side helpers
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- Aibys backend running (see [aibys-backend](https://github.com/Arlchoose-code/aibys-backend))

### Installation

```bash
git clone https://github.com/Arlchoose-code/aibys-frontend.git
cd aibys-frontend
npm install
```

### Environment

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
NEXT_PUBLIC_APP_NAME=Aibys
```

### Run

```bash
npm run dev       # Development
npm run build     # Production build
npm run start     # Production server
```

---

## Related Repositories

| Repo | Description |
|---|---|
| [aibys-backend](https://github.com/Arlchoose-code/aibys-backend) | Go/Gin REST API backend |
| [Indonesian-LLM-Starter](https://github.com/Arlchoose-code/Indonesian-LLM-Starter) | LLM pre-training from scratch |
| [Indonesian-LLM-Finetune](https://github.com/Arlchoose-code/Indonesian-LLM-Finetune) | LoRA fine-tuning |
| [Aibys-Data-Collector](https://github.com/Arlchoose-code/Aibys-Data-Collector) | Dataset collection pipeline |

---

## Author

**Syahril Haryono** — [github.com/Arlchoose-code](https://github.com/Arlchoose-code) · [arlchoose.id](https://arlchoose.id)
