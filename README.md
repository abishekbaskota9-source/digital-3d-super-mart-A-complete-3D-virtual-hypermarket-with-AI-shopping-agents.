# DIGITAL 3D SUPER MART

A mobile-friendly virtual hypermarket prototype built with **Vite** and **Three.js**.

## Run locally

```bash
npm install
npm run dev
```

Create a production build:

```bash
npm run build
npm run preview
```

## Included in this first prototype

- Interactive Three.js supermarket floor with aisles, shelves, sample products, checkout counters and store signage
- Drag-to-rotate, zoom and auto-rotation controls
- First-person walk-through store with keyboard/mouse controls on desktop and touch movement controls on mobile\n- 13 labeled department zones, interactive shelf product hotspots and department signs\n- Licensed CC0 realistic produce GLB display and a real apple GLB product preview\n- Procedural illustrative 3D product viewer for sample catalogue items, with drag rotation, auto-rotation, zoom and reset controls\n- Responsive catalogue with 13 department filters and product search
- Shopping cart with quantity controls and subtotal calculation
- Demo-only checkout notice; no payment is collected

## Current limitations

This is an early front-end prototype using sample products and prices. The produce display and red apple preview use third-party CC0 GLB assets; other catalogue products currently use illustrative procedural models, not exact manufacturer CAD models or packaging scans. It does **not** yet include a production database, customer accounts, live inventory, payment processing, delivery integrations, or a deployed public website. Sample prices and catalogue data must be verified before real sales.

## Next milestones

1. Test the 3D experience on iPhone and desktop.
2. Add a real product catalogue and inventory database.
3. Add secure customer accounts and admin permissions.
4. Integrate payment and delivery providers only after approval.
5. Deploy a preview, test it, and publish only after approval.


## Third-party 3D assets
- Supermarket fit-out and produce models: 3DAssets.dev, CC0 1.0 Universal. See https://3dassets.dev/packs/supermarket-operations and https://3dassets.dev/packs/fresh-produce-and-groceries.
