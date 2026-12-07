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

async function loadPosts(revalidate: number, page = 1): Promise<DanbooruPost[]> {
  const params = new URLSearchParams({ tags: TAGS, limit: "100", order: "id", page: String(page) });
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

export type DailyArtworkEntry = { date: string; post: DanbooruPost };

const DAILY_HISTORY_DAYS = 7;

function formatUtcDay(dayNumber: number): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(dayNumber * 86_400_000));
}

async function loadDailyHistory(): Promise<DailyArtworkEntry[]> {
  try {
    const postsById = new Map<number, DanbooruPost>();
    for (let page = 1; page <= DAILY_HISTORY_DAYS && postsById.size < DAILY_HISTORY_DAYS; page += 1) {
      const posts = await loadPosts(86_400, page);
      for (const post of posts) postsById.set(post.id, post);
    }

    const posts = Array.from(postsById.values()).sort((a, b) => a.id - b.id);
    if (posts.length === 0) return [];

    const today = utcDayNumber(new Date());
    const historyLength = Math.min(DAILY_HISTORY_DAYS, posts.length);
    return Array.from({ length: historyLength }, (_, daysAgo) => {
      const dayNumber = today - daysAgo;
      const postIndex = ((dayNumber % posts.length) + posts.length) % posts.length;
      return { date: formatUtcDay(dayNumber), post: posts[postIndex] };
    });
  } catch (error) {
    console.error("Unable to fetch daily Danbooru history:", error);
    return [];
  }
}

export const getDailyHistory = cache(loadDailyHistory);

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
