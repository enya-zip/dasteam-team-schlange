# TEAM-SCHLANGE interaction pass — 2026-10-31

- Menus and buttons use text labels; removed emoji, ornamental arrows and arbitrary icon glyphs. The existing cover and brand assets remain in use.
- Accepted steering applies in the input handler once the 70 ms repeat guard permits it. Two upcoming turns can be buffered. Swipes trigger after 7 CSS pixels; the draw interpolation for turns is 65 ms. Standard game speed and pure rules are unchanged.
- Original Web Audio music and effects live in public/audio.js. User interaction unlocks audio. Sound, music and reduced-motion choices persist locally. Existing mute preferences are respected.
- New feedback includes recruitment bubbles, score response, a travelling crew hop, coffee steam, physical comedy collision feedback, a short crash beat, and a personal-record fanfare. Reduced-motion mode removes particles, hops, shake and movement tweening.

## Verification

- Node syntax checks, six-export logic contract, and the existing 2500-step rule simulation passed.
- Headless Chromium: 320x568, 390x844, 430x932 and 844x390 layouts; screenshots reviewed.
- Real CDP touch: a 9px downward swipe steers with the page fixed. The first turn was applied within its event (0 ms engine queue delay); buffered double turns also passed. This is an engine measurement, not a claim of zero display/device latency.
- Cover, menu, settings, records, help, pause, resume, recruitment, collision, results and restart passed without page errors.
- A 49-step play-through recruited 5 people and collected coffee; bonus score and feedback verified. Reduced-motion pickup had no particles.
- All effects rendered through OfflineAudioContext with nonzero output, mute rendered silence. Highest isolated tested effect peak: 0.236 (-12.5 dBFS). Music remains below the effects.
- Local Bun, project dependencies and workerd tests unavailable in the editing environment; the platform build performs the complete bundled build and TypeScript checks.
