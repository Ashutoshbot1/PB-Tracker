import "server-only";
import { youtubeId, type VideoInfo } from "./video";

/**
 * Title and channel of a YouTube video from YouTube's public oEmbed endpoint
 * (no key needed), cached for a day. Anything else, or any failure, is null:
 * the card then shows the link itself.
 */
async function youtubeInfo(url: string): Promise<VideoInfo | null> {
  const id = youtubeId(url);
  if (!id) return null;
  const watch = `https://www.youtube.com/watch?v=${id}`;
  try {
    const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(watch)}`, {
      next: { revalidate: 86_400 },
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { title?: unknown; author_name?: unknown };
    if (typeof data.title !== "string" || !data.title) return null;
    return { title: data.title, author: typeof data.author_name === "string" ? data.author_name : null };
  } catch {
    return null;
  }
}

/** Info for every link that has some, keyed by the link. */
export async function getVideoInfos(urls: string[]): Promise<Record<string, VideoInfo>> {
  const unique = [...new Set(urls)];
  const infos = await Promise.all(unique.map(youtubeInfo));
  return Object.fromEntries(
    unique.flatMap((url, i) => {
      const info = infos[i];
      return info ? [[url, info] as const] : [];
    }),
  );
}
