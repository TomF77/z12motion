# Z12Motion - AI Video Editing Suite

## KNOWN BUG: Video Preview Not Working

Video audio plays but no image shows. See `HANDOVER.md` for debug steps.
Debug logs are in `remotion/DynamicComposition.tsx` - look for `[NativeVideo]` in console.

## Project Overview

Z12Motion is a web-based video editing suite built with Next.js 14 and Remotion. It features a timeline editor, AI-powered agents for content generation, and template-based quick edits.

**Port**: 3010 (`npm run dev` starts on localhost:3010)

---

## Architecture

```
+----------------------------------------------------------+
|                  Z12MOTION WEB APP                       |
|                  (Next.js 14 + React 18)                 |
+----------+------------------+------------------+---------+
|  ASSETS  |     PREVIEW      |    AI CHAT       | EXPORT  |
|  Panel   | @remotion/player | 3 Agent Tabs     | Button  |
+----------+------------------+------------------+---------+
|                    TIMELINE                              |
|  V1 |====[Clip]====|      |====[Clip]====|              |
|  V2 |    |====[Overlay]===|                             |
|  A1 |====[Audio]========================================|
+----------------------------------------------------------+
```

---

## Key Commands

```bash
npm install              # Install dependencies
npm run dev              # Start development server on port 3010
npm run build            # Build for production
npm run start            # Start production server
```

---

## AI Agents

### Picasso (Image Generation)
- API: `/api/ai/generate`
- Model: Flux Schnell (black-forest-labs/flux-schnell)
- Purpose: Text-to-image generation

### DiCaprio (Animation)
- API: `/api/ai/animate`
- Model: Stable Video Diffusion
- Purpose: Image-to-video animation

### Director (Audio Processing)
- API: `/api/ai/transcribe` - Whisper transcription
- API: `/api/ai/silence` - FFmpeg silence detection
- Purpose: Audio analysis and processing

---

## Directory Structure

```
app/
├── layout.tsx                 # Root layout
├── page.tsx                   # Main editor page
├── templates/page.tsx         # Template gallery
└── api/
    ├── render/route.ts        # Remotion rendering
    ├── ai/
    │   ├── generate/route.ts  # Picasso API
    │   ├── animate/route.ts   # DiCaprio API
    │   ├── transcribe/route.ts
    │   └── silence/route.ts
    ├── upload/route.ts        # File uploads
    └── compositions/route.ts  # Template list

components/
├── editor/
│   ├── EditorLayout.tsx       # 4-panel layout
│   ├── TopBar.tsx             # Top toolbar
│   ├── AssetPanel.tsx         # Asset library
│   ├── PreviewPanel.tsx       # Remotion player
│   ├── ChatPanel.tsx          # AI chat wrapper
│   └── TimelinePanel.tsx      # Timeline wrapper
├── timeline/
│   ├── Timeline.tsx           # Timeline container
│   ├── Track.tsx              # Track component
│   ├── Clip.tsx               # Draggable clip
│   ├── Playhead.tsx           # Playhead indicator
│   └── TimeRuler.tsx          # Time ruler
└── chat/
    ├── AgentTabs.tsx          # Agent tab switcher
    ├── ChatMessages.tsx       # Message display
    ├── ChatInput.tsx          # Input field
    └── QuickActions.tsx       # Preset buttons

lib/
├── stores/
│   ├── editorStore.ts         # Zustand editor state
│   ├── chatStore.ts           # Chat state
│   └── types.ts               # TypeScript types
├── agents/
│   └── agent-client.ts        # API client wrapper
└── utils/
    ├── cn.ts                  # Class name utility
    └── time.ts                # Timecode utilities

remotion/
├── index.ts                   # Remotion entry
├── Root.tsx                   # Composition registry
└── DynamicComposition.tsx     # Runtime composition
```

---

## State Management

Uses Zustand with Immer middleware for immutable state updates.

### Editor Store (`editorStore.ts`)
- Project metadata
- Asset library
- Timeline state (tracks, clips, playhead)
- UI state (active panels, rendering status)

### Chat Store (`chatStore.ts`)
- Per-agent message history
- Loading/error states

---

## Templates

10 templates imported from z12-social-videos:
1. CosmicMantra (450 frames)
2. IdealDate (300 frames)
3. Prediction2026 (600 frames)
4. ZodiacRoast (300 frames)
5. CompatibilityMeter (300 frames)
6. ShadowSelf (600 frames)
7. TransformationPOV (600 frames)
8. EasterEggHunt (450 frames)
9. PowerCardFlip (600 frames)
10. WrongHoroscope (600 frames)

---

## Environment Variables

Required in `.env.local`:
```
REPLICATE_API_TOKEN=your_token_here
```

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 14 (App Router) |
| State | Zustand + Immer |
| UI | Tailwind CSS + Radix UI |
| Timeline | Custom Canvas + Native DnD |
| Preview | @remotion/player |
| AI Backend | Replicate API |
| Video | FFmpeg (fluent-ffmpeg) |
| Rendering | @remotion/renderer |

---

## Quick Reference

| Task | Endpoint/Command |
|------|------------------|
| Generate image | POST /api/ai/generate |
| Animate image | POST /api/ai/animate |
| Transcribe audio | POST /api/ai/transcribe |
| Detect silence | POST /api/ai/silence |
| Upload file | POST /api/upload |
| List templates | GET /api/compositions |
| Render video | POST /api/render |
