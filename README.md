# ZOBÉ Studio — starter website

A responsive, static front-end prototype for the ZOBÉ creative photo and styling studio.

## Open it
1. Unzip the folder.
2. Open `index.html` in a modern browser, or upload the whole folder to a static host.
3. No build step or package installation is required.

## Files
- `index.html` — page structure and content
- `styles.css` — all visual styling and responsive layout
- `app.js` — upload, canvas, doodles, basic effects, diary notes, PNG export
- `README.md` — this guide

## What works now
- Responsive landing page and studio interface
- Local image upload (file picker and drag/drop)
- Canvas preview, doodle drawing and stamp placement
- Basic colour/visual effects and spiral overlay
- Diary note overlay
- Reset and PNG download
- Image processing happens in the visitor's browser; images are not uploaded to a server by this starter.

## Important: not yet production-complete
The Dressing Room currently collects a styling brief but does **not** perform realistic AI garment replacement, makeup transfer, hairstyle changes or shoe/accessory try-on. Those require an integrated virtual try-on / image-editing AI service, secure server-side API calls, consent and safety handling. Do not put private API keys in `app.js` or any browser file.

The current Spiral Studio is a simple decorative overlay, not a full Pinterest-grade spiral warp. The Abstract Lab uses browser CSS canvas filters and is not a full generative abstract-art engine. Pink Diary is a starter note overlay, not yet a multi-element scrapbook editor.

## Before taking payments or launching publicly
1. Choose and integrate an image editing / virtual try-on provider. Create a small backend endpoint to protect API credentials.
2. Add clear consent and privacy text, image deletion/retention rules, and an explicit warning not to upload photos of people without permission.
3. Test mobile Safari/Chrome, large images, low-memory phones and accessibility.
4. Add terms, privacy policy, contact/support details and brand ownership checks for ZOBÉ.
5. Add accounts, saved lookbooks and payment/subscription handling only if required. Use a payment provider's hosted checkout; never collect card details yourself.
6. Replace placeholder imagery and verify font/image licensing.
7. Connect a domain and deploy the complete folder to a static host such as Netlify, Vercel or GitHub Pages. If you add a backend, deploy that separately.

## Customisation
Edit the text in `index.html`, colours near the top of `styles.css` (`:root`), and interactions in `app.js`.
