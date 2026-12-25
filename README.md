# For Manikh ♡

A small React birthday memory page. The opening page leads into a note, four photo memories, and a birthday letter. Layout adapts for phones and desktop.

## Add your photos and song

Copy your pictures into `public/memories/` using the filenames in [public/memories/README.txt](public/memories/README.txt). A piano-style Happy Birthday tune is included at `public/song.wav`; you can replace it with another audio file and update the `src` in `src/App.jsx`.

Replace the sample headings and notes in `src/App.jsx` with your own memories and words. If you want the buttons to play a particular track, use an audio file you have permission to use.

The page attempts to start the tune as soon as it opens. Some browsers block audio until the visitor taps the page, so the floating music button remains available as a one-tap fallback.

## Run locally

```sh
npm install
npm run dev
```

## Deploy to Vercel

Import this folder as a Vercel project. Vercel detects Vite automatically; the build command is `npm run build` and the output directory is `dist`.

## Deploy to GitHub Pages

The included GitHub Actions workflow builds and deploys the site when you push to `main`. The Vite base path is configured for the repository name `birthday`.

After pushing the project, open the repository's **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**. The published URL will be `https://amo2003.github.io/birthday/` if the repository stays under the `amo2003` account.
