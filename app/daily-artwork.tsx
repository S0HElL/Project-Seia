"use client";

import { useState } from "react";
import type { DanbooruPost } from "../lib/danbooru";
import { getOriginalPostUrl } from "../lib/danbooru";

export function DailyArtwork({
  initialPost,
  initialImageUrl,
}: {
  initialPost: DanbooruPost;
  initialImageUrl: string;
}) {
  const [post, setPost] = useState(initialPost);
  const [imageUrl, setImageUrl] = useState(initialImageUrl);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function showRandomSeia() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/random", { cache: "no-store" });
      if (!response.ok) throw new Error("No artwork was returned");
      const result = (await response.json()) as { post: DanbooruPost; imageUrl: string };
      setPost(result.post);
      setImageUrl(result.imageUrl);
    } catch {
      setError("Couldn’t load another Seia right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="home-layout">
      <div className="artwork-card home-artwork">
        <img className="artwork-image" src={imageUrl} alt={`Seia artwork from Danbooru, post ${post.id}`} />
      </div>
      <div className="home-info">
        <h1>Seia of the day</h1>
        <p className="intro">Today’s general-rated Seia artwork · Post #{post.id}</p>
        <div className="actions">
          <button className="button button-primary" type="button" onClick={showRandomSeia} disabled={loading}>
            {loading ? "Finding Seia…" : "Show me a random Seia!"}
          </button>
          <a className="text-link" href={getOriginalPostUrl(post)} target="_blank" rel="noreferrer">Original post ↗</a>
        </div>
        {error && <p className="random-error" role="status">{error}</p>}
      </div>
    </section>
  );
}
