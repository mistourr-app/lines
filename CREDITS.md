# Credits — A Quiet Lines

## Game

- Title: **A Quiet Lines**
- Tagline: “Five in a row, at your own pace.”
- Code, rules text, UI copy, ball art and icons: in-house, 2026.
- Inspiration: the public rules of *Color Lines* / *Lines 98*. No original code, assets, names or levels from those products are used. The implementation is clean-room.

## Design system

- **Quiet Grid 0.4.8** - in-house design system (`G:\Studio\shared\design-system`).
- Fonts: **Inter** and **JetBrains Mono**, SIL Open Font License 1.1. License texts are shipped in `src/styles/vendor/quiet-grid/fonts/`.
- Component CSS, tokens and feedback core are vendored from Quiet Grid; see `src/styles/vendor/quiet-grid/vendor-manifest.json`.

## Art

- Ball art: seven glossy pastel balls drawn by the owner in-house (Figma), exported as 128×128 PNG in `assets/balls/`. No third-party art.
- Icons (PWA, favicon) are in-house, built from the same seven-ball language.

## Audio

- No music files and no third-party audio. All sound is synthesised at runtime by the Quiet Grid feedback core using the game's cue kit. No license applies beyond the in-house code.

## Runtime

- Vanilla HTML/CSS/ES modules. No runtime dependencies, no analytics, no accounts, no external services.
- Hosted on GitHub Pages.
