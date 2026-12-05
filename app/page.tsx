import type { Metadata } from "next";
import { ShareButton } from "./share-button";
import { getOriginalPostUrl, getRandomPost, getPostImageUrl } from "../lib/danbooru";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const post = await getRandomPost();
  const imageUrl = post ? getPostImageUrl(post) : null;
  const image = imageUrl ? [{ url: imageUrl }] : [];

  return {
    title: "Random Seia artwork",
    description: "A random, general-rated Seia artwork from Danbooru.",
    openGraph: {
      title: "Random Seia artwork",
      description: "A random, general-rated Seia artwork from Danbooru.",
      type: "website",
      images: image,
    },
    twitter: { card: "summary_large_image", images: image },
  };
}

export default async function HomePage() {
  const post = await getRandomPost();
  const imageUrl = post ? getPostImageUrl(post) : null;
  const shareUrl = post ? `/posts/${post.id}` : "/";

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/">Seia Art Share</a>
        <span className="status-label">Random discovery</span>
      </header>
      {post && imageUrl ? (
        <section className="home-layout">
          <div className="artwork-card home-artwork">
            <img className="artwork-image" src={imageUrl} alt={`Seia artwork from Danbooru, post ${post.id}`} />
          </div>
          <div className="home-info">
            <p className="eyebrow">BLUE ARCHIVE · GENERAL</p>
            <h1>A little Seia for your day.</h1>
            <p className="intro">A random, general-rated artwork from Danbooru. Share its page in Discord to show the artwork preview beneath the link.</p>
            <div className="actions">
              <ShareButton url={shareUrl} />
              <a className="text-link" href={getOriginalPostUrl(post)} target="_blank" rel="noreferrer">Original post ↗</a>
            </div>
            <p className="post-number">Post #{post.id}</p>
          </div>
        </section>
      ) : (
        <section className="error-card">
          <p className="eyebrow">DANBOORU UNAVAILABLE</p>
          <h1>Couldn’t load an artwork right now.</h1>
          <p className="muted">Please try again shortly. The public Danbooru API may be temporarily unavailable or rate-limited.</p>
          <a className="button button-primary" href="https://danbooru.donmai.us/posts?tags=seia_%28blue_archive%29+rating%3Ageneral" target="_blank" rel="noreferrer">Open the matching posts on Danbooru</a>
        </section>
      )}
      <footer className="footer">Artwork is served by Danbooru. All rights remain with the respective artists.</footer>
    </main>
  );
}
