import { cache } from "react";

const API_ROOT = "https://danbooru.donmai.us";
const TAGS = "seia_(blue_archive) -rating:explicit -rating:questionable";

export type DanbooruPost = {
  id: number;
  rating?: string;
  tag_string: string;
  is_deleted?: boolean;
  is_banned?: boolean;
  media_asset?: { status?: string } | null;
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

async function requestPosts(path: string, revalidate = 60): Promise<DanbooruPost[]> {
  const response = await fetch(`${API_ROOT}${path}`, {
    headers: {
      Accept: "application/json",
      "User-Agent": "SeiaOfTheDay/1.0 (public artwork viewer)",
    },
    next: { revalidate },
  });

  if (!response.ok) {
    throw new Error(`Danbooru returned HTTP ${response.status}`);
  }

  return (await response.json()) as DanbooruPost[];
}

function isGeneralSeiaPost(post: DanbooruPost): boolean {
  const tags = new Set(post.tag_string.split(/\s+/));
  return post.rating !== "e"
    && post.rating !== "q"
    && tags.has("seia_(blue_archive)");
}

function usablePosts(posts: DanbooruPost[]): DanbooruPost[] {
  return posts.filter((post) =>
    Number.isInteger(post.id)
    && !post.is_deleted
    && !post.is_banned
    && (!post.media_asset || post.media_asset.status === "active")
    && isGeneralSeiaPost(post)
    && usableImageUrl(post),
  );
}

async function loadPosts(revalidate: number): Promise<DanbooruPost[]> {
  const params = new URLSearchParams({ tags: TAGS, limit: "100", order: "id" });
  return usablePosts(await requestPosts(`/posts.json?${params.toString()}`, revalidate));
}

export async function getRandomPost(excludedIds: readonly number[] = []): Promise<DanbooruPost | null> {
  try {
    const excluded = new Set(excludedIds);
    const posts = (await loadPosts(60)).filter((post) => !excluded.has(post.id));
    if (posts.length === 0) return null;
    return posts[Math.floor(Math.random() * posts.length)];
  } catch (error) {
    console.error("Unable to fetch a random Danbooru post:", error);
    return null;
  }
}

function utcDayNumber(date: Date): number {
  return Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86_400_000);
}

async function loadDailyPost(): Promise<DanbooruPost | null> {
  try {
    const posts = await loadPosts(86_400);
    if (posts.length === 0) return null;
    return posts[utcDayNumber(new Date()) % posts.length];
  } catch (error) {
    console.error("Unable to fetch the daily Danbooru post:", error);
    return null;
  }
}

export const getDailyPost = cache(loadDailyPost);

async function loadPost(id: number): Promise<DanbooruPost | null> {
  try {
    const response = await fetch(`${API_ROOT}/posts/${id}.json`, {
      headers: {
        Accept: "application/json",
        "User-Agent": "SeiaOfTheDay/1.0 (public artwork viewer)",
      },
      next: { revalidate: 60 },
    });

    if (!response.ok) return null;
    const post = (await response.json()) as DanbooruPost;
    return usablePosts([post]).length > 0 ? post : null;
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
