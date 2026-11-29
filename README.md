# Rote — website

Static site for the Rote iPhone app: home, manifesto, research, privacy policy.
Plain HTML, one stylesheet, one script. No build step, no dependencies, no tracking.

## Publish on GitHub Pages

1. Create a repository (for example `rote`) and upload everything in this folder to its root.
2. Repository → Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
3. The site appears at `https://<username>.github.io/rote/`.

All links are relative, so it works at that address or on a custom domain without changes.

## Before you publish

- **App Store link.** When the app is live, set `APP_STORE_URL` at the top of `assets/site.js`. The "Coming soon" label on the home page becomes a download button.
- **In the app.** Point `AppLinks.privacy` at `…/privacy.html` and `AppLinks.support` at the home page (`…/#support`).

## Manifesto footage

The first section of `about.html` shows a drawn figure of one neuron reaching another.
To replace it with footage, add a file named `assets/neuron.mp4`; the page swaps it in automatically
(muted, looping, shown in grayscale). Aim for H.264, 5 to 12 seconds, about 1600 px wide, no audio track, under 8 MB.
Then change the caption under it ("Fig. 1. …") in `about.html` to credit the source.
Only use footage you have the right to publish.

## Manifesto owl

`assets/owl.jpg` is the supplied photo, already processed (faded grayscale, fluted glass, grain).
A small map of the bird's outline is embedded in `about.html` (the long `data-glyphs` value); the glyph animation
in `assets/site.js` reads it so the letters tear at the outline and stay off the bird. `assets/owl-field.png` is the same map as a file, kept for reference.
Only use a photo you have the right to publish.

## Type

Barlow 400 / 500 / 600, self-hosted in `assets/fonts` (SIL Open Font License).
Every font size is a step of the augmented fourth scale (×1.4142), defined as `--t-1` to `--t5` at the top of `assets/site.css`.
