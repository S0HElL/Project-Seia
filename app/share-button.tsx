"use client";

import { useState } from "react";

export function ShareButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    try {
      const shareLink = new URL(url, window.location.origin).toString();
      await navigator.clipboard.writeText(shareLink);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("Copy this share link:", new URL(url, window.location.origin).toString());
    }
  }

  return (
    <button className="button button-secondary" onClick={copyLink} type="button">
      {copied ? "Link copied" : "Copy share link"}
    </button>
  );
}
