import { ImageResponse } from 'next/og';
import { HEADLINE } from '@/data/profile';

export const runtime = 'edge';
export const alt = `Sriram Voonna | ${HEADLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OGImage() {
  // Next's default font for this image differs between versions, so pin it.
  // Fetched here, not at module level, because the URL only resolves at runtime.
  const font = await fetch(
    new URL('./noto-sans-regular.ttf', import.meta.url),
  ).then((res) => res.arrayBuffer());

  return new ImageResponse(
    (
      <div
        style={{
          background: '#0a0a0f',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 16,
        }}
      >
        <div style={{
          fontSize: 80,
          fontWeight: 700,
          color: '#ffffff',
          letterSpacing: '-2px',
        }}>
          Sriram Voonna
        </div>
        <div style={{
          fontSize: 36,
          color: '#4ade80',
          fontWeight: 400,
        }}>
          {HEADLINE}
        </div>
        <div style={{
          fontSize: 24,
          color: '#888888',
          marginTop: 8,
        }}>
          React · TypeScript · Node.js
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: 'Noto Sans', data: font }] }
  );
}
