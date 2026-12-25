# Christmas cards

An animated 3D card, one personal link per person.

**Add someone:** add a line to `people` in `people.json`, then `npm install && npm run build` and commit `docs/`.

    { "slug": "ouma", "name": "Ouma", "message": "Optional: her own message." }

- `slug` is the end of the link. `name` is what the card and the WhatsApp preview show.
- Anything in `defaults` (message, sign-off, captions) can be overridden per person.
- `"style": "mates"` gives the friends' version: beach flyover, braai pop-up and its own wording (see `styles`).
- `npm run build` needs Playwright for the preview images. Add a slug (`npm run build -- ouma`) to redo only that preview.
- Hosting: GitHub Pages, branch `main`, folder `/docs`. `site` in `people.json` must match the address.

Map data © OpenStreetMap contributors (ODbL), Overture Maps Foundation. Elevation: Mapzen Terrain Tiles (SRTM and others). Fonts: Caprasimo and Playpen Sans (OFL).
