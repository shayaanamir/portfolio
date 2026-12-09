import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { SITE_TITLE } from './site';

// The link preview shown on LinkedIn, Discord, X, etc. Rendered once at build time.
export const alt = SITE_TITLE;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OpengraphImage() {
  const archivo = await readFile(join(process.cwd(), 'app/_og/archivo-black.ttf'));
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '0 96px',
          background: '#0D0D0D',
          backgroundImage: 'radial-gradient(rgba(123,123,123,0.35) 2px, transparent 2.5px)',
          backgroundSize: '18px 18px',
          fontFamily: 'Archivo Black',
          color: '#FFFFFF',
        }}
      >
        <div style={{ display: 'flex', fontSize: 112, lineHeight: 1, whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '-0.02em' }}>
          Shayaan Amir
        </div>
        <div
          style={{
            display: 'flex',
            marginTop: 40,
            alignSelf: 'flex-start',
            padding: '16px 36px',
            background: '#D92323',
            border: '4px solid #FFFFFF',
            boxShadow: '10px 10px 0 #000000',
            transform: 'skewX(-12deg)',
            fontSize: 52,
            textTransform: 'uppercase',
          }}
        >
          Software Developer
        </div>
        <div style={{ display: 'flex', marginTop: 48, fontSize: 30, color: '#7B7B7B' }}>
          Python · Java · TypeScript — Mumbai
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: 'Archivo Black', data: archivo, weight: 400, style: 'normal' }] },
  );
}
