import { NextResponse } from "next/server";
import { getPostImageUrl, getRandomPost } from "../../../lib/danbooru";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const excludedIds = (searchParams.get("exclude") ?? "")
    .split(",")
    .slice(0, 100)
    .map(Number)
    .filter((id) => Number.isSafeInteger(id) && id > 0);
  const post = await getRandomPost(excludedIds);
  const imageUrl = post ? getPostImageUrl(post) : null;

  if (!post || !imageUrl) {
    return NextResponse.json({ error: "Artwork unavailable" }, { status: 503 });
  }

  return NextResponse.json(
    { post, imageUrl },
    { headers: { "Cache-Control": "no-store, max-age=0" } },
  );
}
