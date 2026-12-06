# LovelyPawsClinic

A playable veterinary clinic management game. Build the practice, take in fictional animal patients, examine and treat them, hire a team, set your prices and keep the lights on.

**Play:** https://kelseyiffert.github.io/LovelyPawsClinic/

## Run locally

```bash
bun install
bun run dev      # http://127.0.0.1:5174
```

```bash
bun run build    # typecheck + production build into dist/
bun run preview  # serve the production build
```

## Notes

- Progress saves to this browser's `localStorage` (six slots plus an autosave). Nothing is sent to a server and saves are not shared between people or devices — each visitor has their own clinic. Use the in-game save dialog to export/import a save file.
- All animals, owners, staff and cases are fictional. This is a lighthearted management simulation, not veterinary training or advice.
