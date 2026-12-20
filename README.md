# Touch Grass · world demo

Node 22.16+, npm, stable Rust (1.85 tested). From the repo root:

```sh
npm ci
npm run build
cargo run --locked
```

Open http://127.0.0.1:8080 with WebGL 2 and internet. Rebuild after edits. For static preview serve
only `dist/` over HTTPS. Without the API posts are tab-only. `npm run format`, `npm run check`,
`npm test`, `cargo fmt --check`, `cargo test`.

- Tap the map to walk or use WASD to move relative to the camera. Hold left/right arrows to rotate
  and up/down arrows to tilt. The view starts facing north.

- Movement is simulated even after Use GPS: a fresh browser position replaces the spawn once.
  Requires permission on HTTPS or loopback. The browser estimate can
  be approximate. No coordinates sent to the Rust server; OpenFreeMap receives tile requests revealing
  the area and IP. Mercator coverage stops at ±85.0511°. No routing, obstacle checks or proof of walking.
  Not for navigation.

- Debug adds session stops 12 m east or 55 m north. Clear removes debug stops. Gather within 26 m for
  3 plays and 1 post per stop every 120 s. Feed/Next/swipe costs one play on playback, loops free.
  Three placeholder FFmpeg fractals. Post puts your clip next. Wallet and cooldowns reset on reload.

- `client/world.ts` styles OpenFreeMap / OpenMapTiles / OpenStreetMap vectors with MapLibre GL. Roads
  are stylized; water polygons cover lakes and oceans. Extrusions use dataset heights or a fallback;
  coverage varies. Flat ground. `walker.ts` draws original Three.js geometry in the same WebGL context.
  `game.ts` holds geography and rules; `app.ts` controls and HUD; `feed.ts` playback and upload.

- `src/main.rs` is a trusted local dev server only. Stores original MP4/WebM files including metadata
  in clips/ (20 MB each, 50 numeric filenames). MIME checked, contents not validated. No authentication,
  moderation or authoritative economy. Don't expose publicly. Old Python uploads are not migrated.

Practice stops from Central Park Conservancy, not affiliated with any game:

- https://www.centralparknyc.org/locations/bethesda-fountain
- https://www.centralparknyc.org/locations/bethesda-terrace
- https://www.centralparknyc.org/locations/cherry-hill-fountain
- https://www.centralparknyc.org/locations/bow-bridge
- https://www.centralparknyc.org/locations/strawberry-fields
