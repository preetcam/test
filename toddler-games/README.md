# Toddler Fun: Learn & Play

A tiny, static, browser-based set of mini-games designed for toddlers: big buttons, bright colors, voice feedback, and fun interactions. No data collection, no ads.

## Features
- Colors & Shapes: Listen to a prompt and tap the correct colorful shape, or free play.
- Animal Sounds: Tap cute animals and hear spoken sounds.
- ABC Tracing: Trace large letters on a canvas with finger or mouse.
- Counting: Count items and pick the right number.
- Memory: Flip cards and match pairs.

## Getting started
This is a static site. You can open `index.html` directly in a browser, or serve locally for best results.

### Option 1: Open directly
- Open the file `/workspace/toddler-games/index.html` in your browser.

### Option 2: Serve locally
From the project directory:

```bash
cd /workspace/toddler-games
python3 -m http.server 5173
```

Then open `http://localhost:5173` in your browser.

## Notes
- Voice is powered by the browser's Speech Synthesis API. It may require an initial user gesture and varies by device/browser.
- Fullscreen works when user interaction allows it.
- Everything is client-side; works offline after first load.

## License
MIT