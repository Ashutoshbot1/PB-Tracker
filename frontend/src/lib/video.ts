/** Helpers for exercise video links, safe on server and client. */

export type VideoInfo = { title: string; author: string | null };

/** The 11-character id of a YouTube link (watch, youtu.be, shorts, embed, live), or null. */
export function youtubeId(raw: string): string | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www\.|m\.|music\.)/, "");
  let id: string | null = null;
  if (host === "youtu.be") id = url.pathname.slice(1).split("/")[0];
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    id = url.searchParams.get("v");
    const path = url.pathname.match(/^\/(?:shorts|embed|live|v)\/([^/?#]+)/);
    if (!id && path) id = path[1];
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

/** A thumbnail for the link, when the site gives one without an API key. */
export function videoThumb(url: string): string | null {
  const id = youtubeId(url);
  return id ? `https://i.ytimg.com/vi/${id}/mqdefault.jpg` : null;
}

/** "youtube.com", "instagram.com"… for showing where a link goes. */
export function videoHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^(www\.|m\.)/, "");
  } catch {
    return url;
  }
}
