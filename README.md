# Touch Grass / Central Park
Run `python3 server.py` (Python 3.10+) and open http://127.0.0.1:8080. No runtime packages. Local posts persist in clips/; reload to see other posts. Trusted development only: no accounts, moderation, server-side economy or strong media validation. 50 files, 20 MB each. Do not expose the Python server publicly.

For static hosting publish only public/ over HTTPS. Without the clips API posts are temporary local previews. GPS stays on the device. This is a demo, not proof of walking: balances and cooldowns reset on reload and carry between modes. GPS requires a fix within 700 m of a stop, accuracy within 35 m. Use actual marked paths, never follow the illustration as directions.

Gather at spawn then hold S to reach Bethesda Terrace. Tap terrain or use WASD/arrows. Choose a stop to track a bearing instead of the closest flag. Each flag refills in 120s, gives 3 plays and 1 post within 26 m. Each playback start via Feed or Next costs 1; looping is free. Swipe up or use Next. Upload MP4/WebM for 1 post. Three sample fractal loops rendered with FFmpeg mandelbrot, hue shifts 0/120/215.

## Development
Node 22: `npm install`, `npm test`, `npm run format`, `npm run check`. Python: install ruff==0.11.12 then `ruff format .` and `ruff check .`. game.js handles rules and coordinates, draw.js canvas, app.js state and controls, feed.js media. No build step.

Landmark coordinates from Central Park Conservancy, not verified game locations. Scenery and trails are fictional.
- https://www.centralparknyc.org/locations/bethesda-fountain
- https://www.centralparknyc.org/locations/bethesda-terrace
- https://www.centralparknyc.org/locations/cherry-hill-fountain
- https://www.centralparknyc.org/locations/bow-bridge
- https://www.centralparknyc.org/locations/strawberry-fields
