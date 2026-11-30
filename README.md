# Living ASCII Portrait

Turn a photo into a portrait made entirely of your own words, lit like a lamp in a window.

Write a message, choose a photo, and every letter in the picture is yours. Bright areas are drawn with large, bold letters and shadows with small, dim ones, so the face stays clear and the message stays readable.

## Features

- Portrait built from your own message
- Warm lamp-light look with glow, flicker, vignette and film grain
- Ripple effect that follows your cursor or finger
- ASCII border frame around every image
- Upload, drag and drop, paste, or take a selfie
- Controls for Light, Zoom, Contrast and Letter size
- GIF export that loops smoothly (up to 2x resolution, 64 amber colors)
- Runs entirely in the browser, so photos are never uploaded

<img width="1899" height="1169" alt="image" src="https://github.com/user-attachments/assets/ec6423d7-f3d6-4e5c-a25e-dd5275ee2e9a" />

## Run locally

No build step. Open `public/index.html` in a browser, or serve the folder:

```bash
npx serve public
```

Camera selfies need HTTPS or localhost.

## Deploy

It's a static site. Point your host at the `public` folder.

- **Vercel:** set Output Directory to `public`, with no build command
- **Netlify / Cloudflare Pages:** publish directory `public`
- **GitHub Pages:** publish the contents of `public`

## Built with

Plain HTML, CSS and JavaScript. It uses canvas for rendering and a custom GIF encoder, with no dependencies.

## Note

Roman Urdu and English work best. Urdu script letters can't join inside the character grid.
