# Z12Motion Implementation Handover

## Project Status: ~80% Complete with Video Preview Bug

### What Was Built

Z12Motion is a web-based video editing suite with:

1. **Next.js 14 App** - Running on port 3010 (`npm run dev`)
2. **4-Panel Editor Layout** - Assets (left), Preview (center), Chat (right), Timeline (bottom)
3. **Timeline System** - V1/V2/A1 tracks, draggable clips, playhead, zoom
4. **AI Chat Panel** - 3 agent tabs (Director/Picasso/DiCaprio)
5. **API Routes** - All implemented at `/api/ai/*`
6. **Template Gallery** - At `/templates` page
7. **Zustand State Management** - editorStore.ts, chatStore.ts

### Current Bug: Video Not Displaying in Preview

**Symptoms:**
- Audio plays correctly
- Video clip shows on timeline
- Console shows "Clips to render: 1" (clip is detected)
- But NO video visible in preview panel

**Debug Info from Console:**
```
[DynamicComposition] Clips to render: 1 Array(1)
[DEBUG] Added test video: Object
[DEBUG] Current assets: Array(0)  <- Stale closure, but clip IS rendering
```

**Last Debug Attempt:**
- Changed video background to RED to check if container is visible
- Added `onLoadedData` and `onError` handlers to NativeVideo component
- File: `remotion/DynamicComposition.tsx`

**Suspected Issues:**
1. AbsoluteFill container may have zero dimensions
2. CORS blocking video from external URL (Big Buck Bunny)
3. Player container aspect ratio issue (1080x1920 vertical)

### Key Files to Check

```
remotion/DynamicComposition.tsx     <- Video rendering logic, has debug logs
components/editor/PreviewPanel.tsx  <- Player setup, has "Test Video" button
lib/stores/editorStore.ts           <- State management
```

### What Works

- [x] Upload files to Assets panel (drag & drop)
- [x] Add clips to timeline (double-click or drag)
- [x] Drag/resize clips on timeline
- [x] Playhead navigation
- [x] Audio playback
- [x] AI Chat UI (Director/Picasso/DiCaprio tabs)
- [x] Template gallery page loads
- [x] Timeline zoom/scroll

### What's Broken

- [ ] **Video preview not showing** (MAIN BUG)
- [ ] Chat endpoints need REPLICATE_API_TOKEN to work
- [ ] Export/render not tested

### To Debug Video Issue

1. Open browser DevTools (F12)
2. Click "Test Video" button in Preview toolbar (yellow button)
3. Look for console logs:
   - `[NativeVideo] Rendering video:` - Shows if component renders
   - `[NativeVideo] Video loaded:` - Shows if video actually loads
   - `[NativeVideo] Video error:` - Shows any loading errors
4. Check Elements tab - look for `<video>` element in preview
5. If RED background shows, container is visible but video not loading
6. If no RED, container itself is hidden (CSS issue)

### Possible Fixes to Try

**Option 1: Check Player container dimensions**
In PreviewPanel.tsx, the Player has:
```tsx
style={{
  aspectRatio: `${width}/${height}`,  // 1080/1920 = 0.5625
  maxHeight: "100%",
  maxWidth: "100%",
}}
```
Try setting explicit dimensions instead.

**Option 2: Use Remotion's Video component with different settings**
Current: Using custom NativeVideo component
Try: Switch back to Remotion's `<Video>` with `pauseWhenBuffering`

**Option 3: CORS issue**
Test video URL: `https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4`
Try a different test video or use local file.

**Option 4: Check if Sequence is active**
The clip starts at frame 0, playhead at frame 0, so Sequence should render.
Add debug inside Sequence to verify it's active.

### Environment Setup

```bash
cd z12motion
npm install
npm run dev  # Runs on localhost:3010
```

Create `.env.local` with:
```
REPLICATE_API_TOKEN=your_token_here
```

### File Structure Summary

```
z12motion/
├── app/
│   ├── page.tsx              # Main editor
│   ├── templates/page.tsx    # Template gallery
│   └── api/
│       ├── ai/generate/      # Picasso - image gen
│       ├── ai/animate/       # DiCaprio - img2video
│       ├── ai/transcribe/    # Director - Whisper
│       ├── ai/silence/       # Director - FFmpeg
│       ├── ai/chat/          # General chat
│       ├── upload/           # File upload
│       ├── compositions/     # Template list
│       └── render/           # Remotion render
├── components/
│   ├── editor/               # EditorLayout, TopBar, AssetPanel, etc.
│   ├── timeline/             # Timeline, Track, Clip, Playhead
│   └── chat/                 # AgentTabs, ChatMessages, ChatInput
├── lib/
│   ├── stores/               # Zustand stores (editorStore, chatStore)
│   └── utils/                # cn.ts, time.ts
├── remotion/
│   ├── DynamicComposition.tsx # Runtime composition (HAS DEBUG LOGS)
│   ├── Root.tsx
│   └── index.ts
└── CLAUDE.md                 # Project documentation
```

### Git Status

Project is NOT committed yet. All files are new/untracked.

---

**Next Steps:**
1. Fix video preview bug (see debug steps above)
2. Test with REPLICATE_API_TOKEN for AI features
3. Test export functionality
4. Remove debug code when working
