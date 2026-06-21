# @cuebytes/hls-video

Drop-in React component for HLS video streams from CueBytes' Media CDN.

- ~3 KB minified, no runtime dependencies (peer-dep on `hls.js` + `react`)
- Native HLS on **Safari / iOS**, dynamic-imported `hls.js` everywhere else
- Plays the streams produced by the portal at [portal.digitalmarketingautomated.com](https://portal.digitalmarketingautomated.com)

## Install

```bash
npm i @cuebytes/hls-video hls.js
```

`hls.js` is a peer dependency. It ships only to browsers that need it (Chrome, Firefox, Edge) because we dynamic-import it.

## Usage

Copy the HLS URL + poster URL from the customer's media library in the portal — the "Copy React snippet" button gives you exactly this:

```jsx
import HlsVideo from '@cuebytes/hls-video';

export default function HeroVideo() {
  return (
    <HlsVideo
      src="https://media.digitalmarketingautomated.com/boiler-point/promo/master.m3u8"
      poster="https://media.digitalmarketingautomated.com/boiler-point/promo/poster.jpg"
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      className="hero-video"
    />
  );
}
```

All `<video>` HTML attributes are forwarded.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `src` | `string` | — | HLS master playlist URL. **Required.** |
| `poster` | `string` | — | Poster JPG URL. |
| `maxBufferLength` | `number` | `30` | Seconds; passed to hls.js. |
| `onFatalError` | `(err: unknown) => void` | — | Called once if HLS playback can't recover. |
| _...everything else_ | `VideoHTMLAttributes` | — | Forwarded to `<video>` (autoplay, muted, controls, className, style, etc.) |

## Why HLS and not just MP4?

A single 88 MB MP4 hero loop forces every visitor — including the ones on Thai 4G — to download the full file before playback starts. HLS chops the video into 6-second segments at three rendition ladders (360p / 720p / 1080p). The browser picks the rendition it can actually sustain in real time. Mobile users on weak networks get a clean 360p that starts in <1s; desktop users on fast networks get full 1080p. Same UX, ~10× faster perceived start.

## How the URLs are produced

Customers upload MP4s into the DMA portal. A worker on the dma server transcodes to HLS + extracts a poster, pushes everything to Cloudflare R2, and the portal's media library shows ready-to-copy URLs + a "Copy React snippet" button. Full design lives in `docs/MEDIA_CDN.md` inside the citizenz-portal repo.

## License

MIT © CueBytes
