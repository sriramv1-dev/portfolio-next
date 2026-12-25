import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { projectsData } from '@/data/projects';
import { getVideos } from './youtube';

const unstableCache = vi.hoisted(() => vi.fn((load: () => unknown) => load));
vi.mock('next/cache', () => ({ unstable_cache: unstableCache }));

const KEY = 'test-key';
const fetchMock = vi.fn<typeof fetch>();
const errorLog = vi.fn();

function item(id: string, snippet: object = {}, privacyStatus = 'public') {
  return {
    snippet: {
      title: `Video ${id}`,
      description: `About ${id}`,
      thumbnails: { maxres: { url: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg` } },
      resourceId: { videoId: id },
      videoOwnerChannelId: 'channel',
      ...snippet,
    },
    status: { privacyStatus },
  };
}

/** Each call to the API gets the next page. */
function respondWith(...pages: object[]) {
  for (const page of pages) fetchMock.mockResolvedValueOnce(Response.json(page));
}

const requestedUrl = (call: number) => new URL(String(fetchMock.mock.calls[call][0]));

beforeEach(() => {
  vi.stubEnv('YOUTUBE_API_KEY', KEY);
  vi.stubEnv('YOUTUBE_PLAYLIST_ID', 'playlist');
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(console, 'error').mockImplementation(errorLog);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  fetchMock.mockReset();
  errorLog.mockReset();
  unstableCache.mockClear();
});

test('a playlist item becomes a video', async () => {
  respondWith({ items: [item('one')] });

  expect(await getVideos()).toEqual([
    {
      title: 'Video one',
      description: 'About one',
      image: 'https://i.ytimg.com/vi/one/maxresdefault.jpg',
      url: 'https://youtube.com/shorts/one',
    },
  ]);
});

test('every page is read, 50 videos at a time and in playlist order', async () => {
  const ids = Array.from({ length: 120 }, (_, i) => `v${i}`);
  const items = ids.map((id) => item(id));
  respondWith(
    { items: items.slice(0, 50), nextPageToken: 'second' },
    { items: items.slice(50, 100), nextPageToken: 'third' },
    { items: items.slice(100) },
  );

  expect((await getVideos()).map(({ title }) => title)).toEqual(ids.map((id) => `Video ${id}`));
  expect([0, 1, 2].map((call) => requestedUrl(call).searchParams.get('pageToken'))).toEqual([null, 'second', 'third']);
  expect(requestedUrl(0).searchParams.get('maxResults')).toBe('50');
  expect(requestedUrl(0).searchParams.get('playlistId')).toBe('playlist');
});

test('several playlists become one list, in the order of their ids and without repeats', async () => {
  vi.stubEnv('YOUTUBE_PLAYLIST_ID', 'first, second,');
  const playlists: Record<string, object[]> = {
    first: [item('one'), item('two')],
    second: [item('two'), item('three')],
  };
  fetchMock.mockImplementation(async (url) => {
    const items = playlists[new URL(String(url)).searchParams.get('playlistId')!];
    return Response.json({ items });
  });

  expect((await getVideos()).map(({ title }) => title)).toEqual(['Video one', 'Video two', 'Video three']);
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

test('private, deleted and repeated videos are left out', async () => {
  respondWith({
    items: [
      item('one'),
      item('mine', {}, 'private'),
      item('gone', { title: 'Deleted video', videoOwnerChannelId: undefined }, 'privacyStatusUnspecified'),
      item('one'),
      item('unlisted', {}, 'unlisted'),
    ],
  });

  expect((await getVideos()).map(({ title }) => title)).toEqual(['Video one', 'Video unlisted']);
});

test.each([
  ['Part 4 #3danimation #cartoon', 'Part 4'],
  ['Chinna Katha #pixar3d style #cute', 'Chinna Katha'],
  ['ఏడు చేపల కథ | Seven Fish #తెలుగుకథలు', 'ఏడు చేపల కథ | Seven Fish'],
  ['#shorts Village', '#shorts Village'],
])('the title "%s" shows as "%s"', async (title, shown) => {
  respondWith({ items: [item('one', { title })] });

  expect((await getVideos())[0].title).toBe(shown);
});

test('a long description is cut between words, and line breaks become spaces', async () => {
  respondWith({
    items: [item('long', { description: 'Two words\n\n'.repeat(50) }), item('short', { description: ' One\nline ' })],
  });

  const [long, short] = await getVideos();
  expect(long.description).toMatch(/^(Two words )+Two( words)?…$/);
  expect(long.description.length).toBeLessThanOrEqual(201);
  expect(short.description).toBe('One line');
});

test('a video without a description has an empty one', async () => {
  respondWith({ items: [item('one', { description: undefined })] });

  expect((await getVideos())[0].description).toBe('');
});

test('only widescreen thumbnails are used, because 4:3 ones would crop a Short', async () => {
  const high = { url: 'https://i.ytimg.com/vi/x/hqdefault.jpg' };
  const medium = { url: 'https://i.ytimg.com/vi/x/mqdefault.jpg' };
  respondWith({
    items: [item('a', { thumbnails: { high, medium } }), item('b', { thumbnails: { high } }), item('c', { thumbnails: undefined })],
  });

  expect((await getVideos()).map(({ image }) => image)).toEqual([
    medium.url,
    'https://i.ytimg.com/vi/b/mqdefault.jpg',
    'https://i.ytimg.com/vi/c/mqdefault.jpg',
  ]);
});

test.each([
  ['YOUTUBE_API_KEY', ''],
  ['YOUTUBE_PLAYLIST_ID', ''],
  ['YOUTUBE_PLAYLIST_ID', ' , '],
])('with %s set to "%s" the saved list shows and YouTube is not called', async (name, value) => {
  vi.stubEnv(name, value);

  expect(await getVideos()).toBe(projectsData.video);
  expect(fetchMock).not.toHaveBeenCalled();
});

test.each([
  ['the call fails', () => fetchMock.mockRejectedValueOnce(new TypeError('fetch failed'))],
  ['YouTube answers with an error', () => fetchMock.mockResolvedValueOnce(new Response(null, { status: 403 }))],
  ['a later page fails', () => {
    respondWith({ items: [item('one')], nextPageToken: 'second' });
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }));
  }],
  ['no video can be shown', () => respondWith({ items: [item('mine', {}, 'private')] })],
])('the saved list shows when %s', async (_, arrange) => {
  arrange();

  expect(await getVideos()).toBe(projectsData.video);
});

test('the list is cached for an hour', async () => {
  respondWith({ items: [item('one')] });
  await getVideos();

  expect(unstableCache).toHaveBeenCalledWith(expect.any(Function), ['youtube-videos', 'playlist'], { revalidate: 3600 });
});

test('the key is sent in a header and never reaches the URL, the videos or the log', async () => {
  respondWith({ items: [item('one')] });
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 403 }));
  const videos = [await getVideos(), await getVideos()];

  expect(new Headers(fetchMock.mock.calls[0][1]?.headers).get('X-Goog-Api-Key')).toBe(KEY);
  expect(errorLog).toHaveBeenCalledOnce();
  for (const output of [requestedUrl(0), videos, errorLog.mock.calls]) {
    expect(JSON.stringify(output)).not.toContain(KEY);
  }
});
