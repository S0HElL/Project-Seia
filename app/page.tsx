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
    description: "A random Seia artwork from Danbooru.",
    openGraph: {
      title: "Random Seia artwork",
      description: "A random Seia artwork from Danbooru",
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

      </header>
      {post && imageUrl ? (
        <section className="home-layout">
          <div className="artwork-card home-artwork">
            <img className="artwork-image" src={imageUrl} alt={`Seia artwork from Danbooru, post ${post.id}`} />
          </div>
          <div className="home-info">
            <h1>Seia artwork, at random</h1>
            <p className="intro">A random Seia illustration from Danbooru. Share its page in Discord to show the artwork preview beneath the link.</p>
            <div className="actions">
              <ShareButton url={shareUrl} />
              <a className="text-link" href={getOriginalPostUrl(post)} target="_blank" rel="noreferrer">Original post ↗</a>
            </div>
            <p className="post-number">Post #{post.id}</p>
          </div>
        </section>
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
