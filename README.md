# Seia Danbooru Share

A small Next.js app that fetches public Danbooru posts tagged `seia_(blue_archive)` and `rating:general`. Its pages include Open Graph metadata, so pasting a share link into Discord displays the artwork preview while keeping the link itself visible.

## Local development

```sh
npm install
npm run dev
```

Open `http://localhost:3000`. The home page shows a random matching post. Use its **Copy share link** button (or open the post page and copy its URL) to share a stable `/posts/{id}` link. That route always displays the matching artwork and links to the original Danbooru post.

## Deploy to Vercel

Import this repository as a Next.js project. No API key or environment variables are required. Optionally set `NEXT_PUBLIC_SITE_URL` to the public origin (for example `https://your-app.vercel.app`) so generated canonical metadata uses the deployed hostname. Vercel's `VERCEL_URL` is used when that variable is omitted.

The app makes public, unauthenticated API requests. Its query is limited to the two configured tags and results are cached for 60 seconds to avoid unnecessary requests. Availability and content are subject to Danbooru's API and community rules.
