"use client";

import { useRef, useState } from "react";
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
  const [imageAvailable, setImageAvailable] = useState(true);
  const [error, setError] = useState("");
  const attemptedIds = useRef(new Set([initialPost.id]));
  const retryInProgress = useRef(false);

  async function requestRandomPost() {
    const excludedIds = Array.from(attemptedIds.current).join(",");
    const response = await fetch(`/api/random?exclude=${excludedIds}`, { cache: "no-store" });
    if (!response.ok) throw new Error("No artwork was returned");
    const result = (await response.json()) as { post: DanbooruPost; imageUrl: string };
    attemptedIds.current.add(result.post.id);
    setPost(result.post);
    setImageUrl(result.imageUrl);
    setImageAvailable(true);
  }

  async function showRandomSeia() {
    if (retryInProgress.current) return;
    retryInProgress.current = true;
    setLoading(true);
    setError("");

    try {
      await requestRandomPost();
    } catch {
      setError("Couldn’t load another Seia right now. Please try again.");
    } finally {
      retryInProgress.current = false;
      setLoading(false);
    }
  }

  async function recoverUnavailableImage() {
    if (retryInProgress.current) return;
    attemptedIds.current.add(post.id);
    retryInProgress.current = true;
    setImageAvailable(false);
    setLoading(true);
    setError("");

    try {
      await requestRandomPost();
    } catch {
      setError("No available Seia artwork could be loaded. Please try again later.");
    } finally {
      retryInProgress.current = false;
      setLoading(false);
    }
  }

  return (
    <section className="home-layout">
      <div className="artwork-card home-artwork">
        {imageAvailable ? (
          <img
            className="artwork-image"
            src={imageUrl}
            alt={`Seia artwork from Danbooru, post ${post.id}`}
            onError={recoverUnavailableImage}
          />
        ) : (
          <p className="muted artwork-placeholder" role="status">Finding another available Seia…</p>
        )}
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
