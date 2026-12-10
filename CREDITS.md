# Credits — A Quiet Lines

## Game

- Title: **A Quiet Lines**
- Tagline: “Five in a row, at your own pace.”
- Code, rules text, UI copy, placeholder ball art and icon: in-house, 2026.
- Inspiration: the public rules of *Color Lines* / *Lines 98*. No original code, assets, names or levels from those products are used. The implementation is clean-room.

## Design system

- **Quiet Grid 0.4.8** — in-house design system (`G:\Studio\design-system`).
- Fonts: **Inter** and **JetBrains Mono**, SIL Open Font License 1.1. License texts are shipped in `src/styles/vendor/quiet-grid/fonts/`.
- Component CSS, tokens and feedback core are vendored from Quiet Grid; see `src/styles/vendor/quiet-grid/vendor-manifest.json`.

## Art

- Balls are **placeholders**, drawn with CSS. The owner supplies the final ball art. Replace the seven `--lines-ball-*` colours and `.lines-ball` paint in `src/styles/theme-lines.css` / `board.css`; keep seven distinguishable marks or an equivalent non-colour cue.
- Icons (PWA, favicon) are in-house placeholders generated from the same seven-ball language.

## Audio

- No music files and no third-party audio. All sound is synthesised at runtime by the Quiet Grid feedback core using the game's cue kit. No license applies beyond the in-house code.

## Runtime

- Vanilla HTML/CSS/ES modules. No runtime dependencies, no analytics, no accounts, no external services.
- Hosted on GitHub Pages.
