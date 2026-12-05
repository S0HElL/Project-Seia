import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShareButton } from "../../share-button";
import { getOriginalPostUrl, getPost, getPostImageUrl } from "../../../lib/danbooru";

type PageProps = { params: Promise<{ id: string }> };

async function findPost(params: PageProps["params"]) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) return null;
  return getPost(Number(id));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const post = await findPost(params);
  if (!post) return { title: "Artwork not found" };

  const imageUrl = getPostImageUrl(post);
  const title = `Seia artwork #${post.id}`;
  const image = imageUrl ? [{ url: imageUrl }] : [];

  return {
    title,
    description: "View this general-rated Seia artwork and its original Danbooru post.",
    openGraph: {
      title,
      description: "View this general-rated Seia artwork and its original Danbooru post.",
      type: "website",
      images: image,
    },
    twitter: { card: "summary_large_image", title, images: image },
  };
}

export default async function ArtworkPage({ params }: PageProps) {
  const post = await findPost(params);
  if (!post) notFound();

  const imageUrl = getPostImageUrl(post);
  if (!imageUrl) notFound();

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/">Seia Art Share</a>
        <a className="text-link" href="/">Random artwork</a>
      </header>
      <section className="artwork-layout">
        <div className="artwork-card">
          <img className="artwork-image" src={imageUrl} alt={`Seia artwork from Danbooru, post ${post.id}`} />
        </div>
        <aside className="artwork-info">
          <p className="eyebrow">BLUE ARCHIVE · GENERAL</p>
          <h1>Seia artwork</h1>
          <p className="muted">Danbooru post #{post.id}</p>
          <div className="actions">
            <a className="button button-primary" href={getOriginalPostUrl(post)} target="_blank" rel="noreferrer">
              View original on Danbooru
            </a>
            <ShareButton url={`${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/posts/${post.id}`} />
          </div>
          <p className="fine-print">This page previews the artwork. The original post and its creator/source information are on Danbooru.</p>
        </aside>
      </section>
    </main>
  );
}
