import type { Metadata } from "next";
import { DailyArtwork } from "./daily-artwork";
import { getDailyPost, getPostImageUrl } from "../lib/danbooru";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const post = await getDailyPost();
  const imageUrl = post ? getPostImageUrl(post) : null;
  const image = imageUrl ? [{ url: imageUrl, alt: "Seia of the day" }] : [];

  return {
    title: "Seia of the day",
    description: "A general-rated Seia artwork, selected for today.",
    openGraph: {
      title: "Seia of the day",
      description: "A general-rated Seia artwork, selected for today.",
      type: "website",
      images: image,
    },
    twitter: { card: "summary_large_image", images: image },
  };
}

export default async function HomePage() {
  const post = await getDailyPost();
  const imageUrl = post ? getPostImageUrl(post) : null;

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/">Seia of the day</a>
      </header>
      {post && imageUrl ? (
        <DailyArtwork initialPost={post} initialImageUrl={imageUrl} />
      ) : (
        <section className="error-card">

          <h1>Artwork unavailable</h1>
          <p className="muted">Please try again shortly. Danbooru may be temporarily unavailable.</p>
          <a className="button button-primary" href="https://danbooru.donmai.us/posts?tags=seia_%28blue_archive%29+rating%3Ageneral" target="_blank" rel="noreferrer">Browse Seia posts on Danbooru</a>
        </section>
      )}
      <footer className="footer">Artwork is served by Danbooru. All rights remain with the respective artists.</footer>
    </main>
  );
}
