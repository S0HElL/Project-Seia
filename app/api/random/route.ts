import { NextResponse } from "next/server";
import { getPostImageUrl, getRandomPost } from "../../../lib/danbooru";

export const dynamic = "force-dynamic";

export async function GET() {
  const post = await getRandomPost();
  const imageUrl = post ? getPostImageUrl(post) : null;

  if (!post || !imageUrl) {
    return NextResponse.json({ error: "Artwork unavailable" }, { status: 503 });
  }

  return NextResponse.json(
    { post, imageUrl },
    { headers: { "Cache-Control": "no-store, max-age=0" } },
  );
}
