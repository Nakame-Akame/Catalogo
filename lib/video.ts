// Solo se aceptan videos de YouTube y Vimeo. Devuelve la URL de incrustación o null.
export function embedDeVideo(url: string): string | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (u.protocol !== "https:") return null;

  const host = u.hostname.toLowerCase().replace(/^(www|m)\./, "");

  let youtubeId: string | null = null;
  if (host === "youtu.be") {
    youtubeId = u.pathname.split("/")[1] ?? null;
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (u.pathname === "/watch") youtubeId = u.searchParams.get("v");
    else youtubeId = u.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] ?? null;
  }
  if (youtubeId && /^[A-Za-z0-9_-]{11}$/.test(youtubeId)) {
    return `https://www.youtube-nocookie.com/embed/${youtubeId}`;
  }

  let vimeoId: string | null = null;
  if (host === "vimeo.com") vimeoId = u.pathname.match(/^\/(\d+)\/?$/)?.[1] ?? null;
  else if (host === "player.vimeo.com") vimeoId = u.pathname.match(/^\/video\/(\d+)\/?$/)?.[1] ?? null;
  if (vimeoId) return `https://player.vimeo.com/video/${vimeoId}`;

  return null;
}
