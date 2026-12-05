import { cache } from "react";

const API_ROOT = "https://danbooru.donmai.us";
const TAGS = "seia_(blue_archive) rating:general";

export type DanbooruPost = {
  id: number;
  tag_string: string;
  file_url?: string | null;
  large_file_url?: string | null;
  source?: string | null;
};

function usableImageUrl(post: DanbooruPost): string | null {
  const candidate = post.large_file_url || post.file_url;
  if (!candidate) return null;

  try {
    const url = new URL(candidate);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

async function requestPosts(path: string): Promise<DanbooruPost[]> {
  const response = await fetch(`${API_ROOT}${path}`, {
    headers: {
      Accept: "application/json",
      "User-Agent": "SeiaDanbooruShare/1.0 (public artwork viewer)",
    },
    next: { revalidate: 60 },
  });

  if (!response.ok) {
    throw new Error(`Danbooru returned HTTP ${response.status}`);
  }

  return (await response.json()) as DanbooruPost[];
}

async function loadRandomPost(): Promise<DanbooruPost | null> {
  const params = new URLSearchParams({ tags: TAGS, limit: "100" });

  try {
    const posts = await requestPosts(`/posts.json?${params.toString()}`);
    const usablePosts = posts.filter((post) => Number.isInteger(post.id) && usableImageUrl(post));
    if (usablePosts.length === 0) return null;
    return usablePosts[Math.floor(Math.random() * usablePosts.length)];
  } catch (error) {
    console.error("Unable to fetch a random Danbooru post:", error);
    return null;
  }
}

export const getRandomPost = cache(loadRandomPost);

async function loadPost(id: number): Promise<DanbooruPost | null> {
  try {
    const response = await fetch(`${API_ROOT}/posts/${id}.json`, {
      headers: {
        Accept: "application/json",
        "User-Agent": "SeiaDanbooruShare/1.0 (public artwork viewer)",
      },
      next: { revalidate: 60 },
    });

    if (!response.ok) return null;
    const post = (await response.json()) as DanbooruPost;
    return usableImageUrl(post) ? post : null;
  } catch (error) {
    console.error(`Unable to fetch Danbooru post ${id}:`, error);
    return null;
  }
}

export const getPost = cache(loadPost);

export function getPostImageUrl(post: DanbooruPost): string | null {
  return usableImageUrl(post);
}

export function getOriginalPostUrl(post: DanbooruPost): string {
  return `${API_ROOT}/posts/${post.id}`;
}
