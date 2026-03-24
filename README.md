# CodeDoc AI v2 — Deep Codebase Intelligence (Next.js Version)

Upload any project ZIP or paste a GitHub URL → AI reads every file and explains EVERYTHING in depth.

## What You Get
- 🎯 Plain English explanation — even non-tech can understand
- 👥 Every user role & what they can/cannot do
- ⚙️ Complete feature list with how each works
- 🔄 Flow diagrams — visual map of the system (Mermaid.js)
- 🏗️ Architecture deep dive (frontend, backend, API)
- 🗄️ Database structure & relationships
- ⚡ Tech stack — why each was chosen + alternatives
- 🔐 Security audit with specific issues
- 📊 Code quality score with real issues
- 📈 Improvement roadmap with code examples

## Quick Start (Next.js Unified)

### Step 1 — GROQ API Key (Free)
👉 https://console.groq.com → Sign Up → API Keys → Create Key

### Step 2 — Environment Setup
1. From project root, copy `.env` from your old `server/` folder or create a new one.
2. Ensure your `.env` contains:
   ```env
   GROQ_API_KEY=your_key_here
   ```

### Step 3 — Install & Run
```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

The application will be available at `http://localhost:3000`.

## Project Structure
```
codedoc2/
├── app/
│   ├── api/                  Next.js API Routes (Backend)
│   │   ├── upload-zip/
│   │   ├── analyze-github/
│   │   ├── deep-analyze/
│   │   └── health/
│   ├── layout.js             Root Layout (Mermaid, fonts scripts)
│   ├── page.js               Main application (Home)
│   └── globals.css           Global styles
├── components/               React components
├── lib/                      Shared backend logic (Groq API, Code Parser)
├── public/                   Public assets
└── next.config.js            Next.js configuration
```

## Tech Stack
Next.js 14 · React 18 · GROQ API (Llama 3.1) · Mermaid.js · Lucide React · Framer Motion
