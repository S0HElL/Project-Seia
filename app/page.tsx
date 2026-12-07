import type { Metadata } from "next";
import { DailyArtwork } from "./daily-artwork";
import { getDailyHistory, getPostImageUrl } from "../lib/danbooru";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const history = await getDailyHistory();
  const post = history[0]?.post;
  const imageUrl = post ? getPostImageUrl(post) : null;
  const image = imageUrl ? [{ url: imageUrl, alt: "Seia of the day" }] : [];

  return {
    title: "Seia of the day",
    description: "Today's Seia",
    openGraph: {
      title: "Seia of the day",
      description: "Today's Seia",
      type: "website",
      images: image,
    },
    twitter: { card: "summary_large_image", images: image },
  };
}

export default async function HomePage() {
  const history = await getDailyHistory();
  const post = history[0]?.post;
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
          <a className="button button-primary" href="https://danbooru.donmai.us/posts?tags=seia_%28blue_archive%29+-rating%3Aquestionable++-rating%3Aexplicit+&z=5" target="_blank" rel="noreferrer">Browse Seia posts on Danbooru</a>
        </section>
      )}
      {history.length > 1 && (
        <details className="history-menu">
          <summary>Recent daily Seias <span>{history.length - 1}</span></summary>
          <div className="history-grid">
            {history.slice(1).map(({ date, post: previousPost }) => {
              const previousImageUrl = getPostImageUrl(previousPost);
              if (!previousImageUrl) return null;

              return (
                <a className="history-card" href={`/posts/${previousPost.id}`} key={previousPost.id}>
                  <div className="history-image-frame">
                    <img className="history-image" src={previousImageUrl} alt={`Seia artwork from ${date}`} loading="lazy" />
                  </div>
                  <span className="history-date">{date}</span>
                  <span className="history-post">Post #{previousPost.id}</span>
                </a>
              );
            })}
          </div>
        </details>
      )}
      <footer className="footer">Artwork is served by Danbooru. All rights remain with the respective artists.</footer>
    </main>
  );
}
