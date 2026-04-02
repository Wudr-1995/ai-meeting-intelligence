# MeetingMind - AI Meeting Intelligence Platform

Transform meeting recordings into structured, actionable outcomes with AI-powered analysis.

## Features

- 🎙️ **Audio Upload** - Drag & drop MP3, WAV, M4A files
- 📝 **Smart Transcription** - Powered by OpenAI Whisper
- 🤖 **AI Analysis** - GPT-4o extracts summaries, decisions, action items
- ✅ **Action Item Tracking** - Dashboard to track all follow-ups
- 💬 **Meeting Repository** - Searchable history of all meetings

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS v4
- **Database**: SQLite + Prisma
- **AI**: OpenAI Whisper + GPT-4o
- **Auth**: JWT-based authentication

## Getting Started

### Prerequisites

- Node.js 18+
- OpenAI API key

### Installation

```bash
# Clone and install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env and add your OPENAI_API_KEY

# Initialize the database
npx prisma db push

# Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to start.

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Landing page
│   ├── app/
│   │   ├── page.tsx         # Main dashboard
│   │   ├── action-items/     # Action items page
│   │   └── meetings/[id]/   # Meeting detail page
│   └── api/
│       ├── auth/             # Auth endpoints
│       ├── meetings/        # Meeting CRUD + upload
│       └── action-items/     # Action items CRUD
├── lib/
│   ├── auth.ts               # JWT authentication
│   ├── openai.ts             # Whisper + GPT-4o integration
│   └── prisma.ts             # Prisma client
└── types/
    └── index.ts              # TypeScript interfaces
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `OPENAI_API_KEY` | Your OpenAI API key (required) |
| `JWT_SECRET` | Secret for JWT tokens |
| `NEXT_PUBLIC_APP_URL` | App URL (default: http://localhost:3000) |

## API Endpoints

- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Sign in
- `POST /api/meetings/upload` - Upload audio file
- `GET /api/meetings` - List meetings
- `GET /api/meetings/:id` - Get meeting details
- `GET /api/action-items` - List all action items
- `PATCH /api/action-items/:id` - Toggle action item

## License

MIT
