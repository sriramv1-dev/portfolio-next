import 'server-only';
import { unstable_cache } from 'next/cache';
import { projectsData, type VideoProject } from '@/data/projects';

const API_URL = 'https://www.googleapis.com/youtube/v3/playlistItems';
const ONE_HOUR = 60 * 60;
const MAX_DESCRIPTION = 200;

/** The parts of a playlistItems.list response used here. */
interface PlaylistPage {
  nextPageToken?: string;
  items?: PlaylistItem[];
}

interface PlaylistItem {
  snippet: {
    title: string;
    description?: string;
    thumbnails?: Partial<Record<string, { url: string }>>;
    resourceId: { videoId: string };
    /** Left out by YouTube when the video is private or deleted. */
    videoOwnerChannelId?: string;
  };
  status?: { privacyStatus?: string };
}

/** The playlists' videos in one list, or the list in data/projects.ts when YouTube has none to give. */
export async function getVideos(): Promise<VideoProject[]> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  // One id, or several with commas between them.
  const playlistIds = (process.env.YOUTUBE_PLAYLIST_ID ?? '').split(',').map((id) => id.trim()).filter(Boolean);
  if (!apiKey || playlistIds.length === 0) return projectsData.video;

  // When a refresh throws, Next.js keeps the last list that loaded.
  const load = unstable_cache(() => fetchVideos(apiKey, playlistIds), ['youtube-videos', ...playlistIds], {
    revalidate: ONE_HOUR,
  });

  try {
    const videos = await load();
    return videos.length > 0 ? videos : projectsData.video;
  } catch (error) {
    console.error('Using the saved video list.', error instanceof Error ? error.message : error);
    return projectsData.video;
  }
}

async function fetchVideos(apiKey: string, playlistIds: string[]): Promise<VideoProject[]> {
  const playlists = await Promise.all(playlistIds.map((id) => fetchPlaylist(apiKey, id)));

  // Keyed by id, because the same video can be in a playlist twice, or in two playlists.
  const videos = new Map<string, VideoProject>();
  for (const { snippet, status } of playlists.flat()) {
    if (!snippet.videoOwnerChannelId || status?.privacyStatus === 'private') continue;
    const id = snippet.resourceId.videoId;
    if (!videos.has(id)) videos.set(id, toVideo(id, snippet));
  }
  return [...videos.values()];
}

async function fetchPlaylist(apiKey: string, playlistId: string): Promise<PlaylistItem[]> {
  const items: PlaylistItem[] = [];
  let pageToken: string | undefined;

  do {
    const query = new URLSearchParams({ part: 'snippet,status', maxResults: '50', playlistId });
    if (pageToken) query.set('pageToken', pageToken);

    const response = await fetch(`${API_URL}?${query}`, {
      // A header keeps the key out of URLs, which end up in logs.
      headers: { 'X-Goog-Api-Key': apiKey },
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`YouTube answered with status ${response.status}`);

    const page: PlaylistPage = await response.json();
    items.push(...(page.items ?? []));
    pageToken = page.nextPageToken;
  } while (pageToken);

  return items;
}

function toVideo(id: string, { title, description, thumbnails }: PlaylistItem['snippet']): VideoProject {
  return {
    title: withoutHashtags(title),
    description: shorten(description ?? ''),
    // Only these two sizes are widescreen. The 4:3 ones would crop the top and bottom of a Short.
    image: thumbnails?.maxres?.url ?? thumbnails?.medium?.url ?? `https://i.ytimg.com/vi/${id}/mqdefault.jpg`,
    // YouTube redirects videos that are not Shorts to their normal page.
    url: `https://youtube.com/shorts/${id}`,
  };
}

/** Hashtags come last, so the title ends at the first one. A title that starts with one stays whole. */
function withoutHashtags(title: string) {
  return title.split(/\s+#/)[0].trim();
}

/** The start of the text on one line, cut between words. */
function shorten(text: string) {
  const line = text.replace(/\s+/g, ' ').trim();
  if (line.length <= MAX_DESCRIPTION) return line;

  const start = line.slice(0, MAX_DESCRIPTION);
  return `${start.slice(0, start.lastIndexOf(' '))}…`;
}
