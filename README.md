# Seia of the day

A small Next.js app that displays one general-rated Seia artwork each UTC day, with a button to browse another random general-rated Seia from Danbooru. If an image fails to load, the page automatically tries another post. The home page Open Graph metadata points to the daily artwork so sharing the main site link previews that day's image.

## Local development

```sh
npm install
npm run dev
```

Open `http://localhost:3000`. The home page displays the day's selected general-rated artwork; use **Show me a random Seia!** to swap in another one. Each `/posts/{id}` route displays its matching general-rated artwork and links to the original Danbooru post.

## Deploy to Vercel

Import this repository as a Next.js project. No API key or environment variables are required. Optionally set `NEXT_PUBLIC_SITE_URL` to the public origin. The default metadata hostname is `https://seia-of-the-day.vercel.app`.

The app makes public, unauthenticated API requests. The daily candidate list is cached for 24 hours, and random candidate lists for 60 seconds, to avoid unnecessary requests. Posts are checked for both Seia and `rating:general` tags before display. Availability and content are subject to Danbooru's API and community rules.
