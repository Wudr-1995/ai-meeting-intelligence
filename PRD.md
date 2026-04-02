# AI Meeting Intelligence Platform - MVP PRD

> Version: 1.0  
> Date: 2026-03-31  
> Status: Draft

## 1. Concept & Vision

**MeetingMind** — An AI-powered meeting intelligence platform that transforms the chaos of meetings into structured, actionable outcomes.

**Core insight:** Professionals spend 20-30% of their work week in meetings, but most meetings produce vague action items, forgotten decisions, and zero accountability. Existing tools (Otter, Fireflies, Zoom Whiteboard) either transcribe but don't synthesize, or require too much manual setup.

**The promise:** Upload meeting audio (or connect calendar), get back: full transcript + AI-generated summary + key decisions + action items with owners + follow-up scheduling.

## 2. Problem Statement

- Meetings are information-dense but poorly extracted
- Action items get lost in chat and forgotten
- No single source of truth for "what was decided and by when"
- Post-meeting follow-up is manual and inconsistent
- Knowledge stays siloed in meeting records no one reads again

## 3. Target Users

**Primary:** 
- Startup founders and product managers (fast-paced, need quick decisions)
- Consultants and account managers (client meetings, need to track commitments)
- Project managers (cross-functional meetings, need action tracking)

**Secondary:**
- Enterprise teams (meeting-heavy, need compliance/audit trails)
- Sales teams (client calls, need CRM integration)

## 4. MVP Feature Set

### Core MVP Features

1. **Audio Upload & Transcription**
   - Upload MP3/WAV/M4A files
   - Drag-and-drop interface
   - Support for 1-hour+ recordings
   - Basic speaker diarization (who said what)

2. **AI Meeting Analysis**
   - Automatic summary (3-5 bullet points)
   - Key decisions extracted and listed
   - Action items identified (with suggested owners)
   - Topic/Agenda detection

3. **Meeting Repository**
   - List of all uploaded meetings
   - Search across transcripts
   - Tag/categorize meetings

4. **Action Item Tracker**
   - Dashboard of open action items
   - Mark items complete
   - Due date tracking (basic)

### Out of Scope (v1)
- Calendar integration
- Real-time meeting transcription
- Zoom/Meet plugins
- Team collaboration features
- Mobile app

## 5. Product Direction / UX

**Web app (MVP):** Single-page app with clean, minimal UI

```
[Upload Zone] → [Processing] → [Results View]
                     ↓
              [Meeting List]
                     ↓
              [Action Items Dashboard]
```

**Tech Stack (MVP):**
- Frontend: Next.js + Tailwind CSS (or vanilla HTML/CSS/JS for speed)
- Backend: Node.js API or serverless functions
- Transcription: Whisper API (OpenAI) or AssemblyAI
- AI Analysis: GPT-4o (structured output)

**Design Principles:**
- Clean, professional, productivity-focused
- Light mode default
- Fast load times
- No learning curve - just upload and get results

## 6. Go-to-Market

**Initial Channel:** 
- Indie Hackers, Product Hunt launch
- Twitter/social media presence
- Cold outreach to early users

**Pricing (MVP):**
- Free: 3 meetings/month
- Pro ($19/mo): Unlimited meetings + export

## 7. Success Metrics (MVP)

- 100 signups in first month
- 50 meetings uploaded
- NPS > 30

## 8. Technical Approach

### Architecture
```
[Web UI] → [API Server] → [Whisper API] → [Transcript]
                     ↓
              [GPT-4o Analysis] → [Structured JSON]
                     ↓
              [Database] → [Dashboard]
```

### Database Schema (Simple)
```
meetings: id, title, date, transcript, summary, decisions, created_at
action_items: id, meeting_id, description, owner, due_date, completed
```

### API Endpoints
- POST /api/meetings/upload - Upload audio, trigger transcription
- GET /api/meetings - List all meetings
- GET /api/meetings/:id - Get meeting details + analysis
- GET /api/action-items - Dashboard of open items
- PATCH /api/action-items/:id - Mark complete

## 9. MVP Development Tasks

### Phase 1: Core MVP (Goal: 1 week)
- [ ] Project setup (Next.js or simple HTML/JS)
- [ ] Audio upload UI
- [ ] Backend API skeleton
- [ ] Whisper integration for transcription
- [ ] GPT-4o analysis pipeline
- [ ] Meeting results display
- [ ] Action items dashboard
- [ ] Basic styling

### Phase 2: Polish (Goal: 3-4 days)
- [ ] User auth (simple email login)
- [ ] Meeting history + search
- [ ] Export to PDF/Markdown
- [ ] Landing page

---

*This is an MVP spec. Ship fast, validate, iterate.*
