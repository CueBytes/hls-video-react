/**
 * @cuebytes/hls-video
 *
 * Drop-in React component for HLS streams served from CueBytes' Media CDN
 * (https://media.digitalmarketingautomated.com/...). On Safari / iOS the
 * underlying <video> element handles HLS natively; on Chrome / Firefox /
 * Edge we dynamic-import hls.js so the library only ships to browsers that
 * actually need it.
 *
 * Backed by the portal at portal.digitalmarketingautomated.com — see
 * docs/MEDIA_CDN.md in citizens-portal repo for the upload + transcode
 * pipeline.
 */

import * as React from 'react';

export type HlsVideoProps = Omit<
  React.VideoHTMLAttributes<HTMLVideoElement>,
  'src'
> & {
  /** HLS master playlist URL, e.g.
   *  https://media.digitalmarketingautomated.com/<slug>/<id>/master.m3u8 */
  src: string;
  /** Poster JPG URL from R2. */
  poster?: string;
  /** Forwarded to <video>. */
  className?: string;
  /** Forwarded to <video>. */
  style?: React.CSSProperties;
  /** Initial buffer length (s) handed to hls.js. Default 30. */
  maxBufferLength?: number;
  /** Called when hls.js (or native HLS) reports a fatal error. */
  onFatalError?: (err: unknown) => void;
};

export const HlsVideo = React.forwardRef<HTMLVideoElement, HlsVideoProps>(
  function HlsVideo(
    {
      src,
      poster,
      maxBufferLength = 30,
      onFatalError,
      ...rest
    },
    forwardedRef
  ) {
    const innerRef = React.useRef<HTMLVideoElement>(null);

    React.useImperativeHandle(
      forwardedRef,
      () => innerRef.current as HTMLVideoElement,
      []
    );

    React.useEffect(() => {
      const v = innerRef.current;
      if (!v || !src) return;

      // Native HLS (Safari, iOS).
      if (v.canPlayType('application/vnd.apple.mpegurl')) {
        v.src = src;
        return;
      }

      let hls: import('hls.js').default | undefined;
      let cancelled = false;

      import('hls.js')
        .then(({ default: Hls }) => {
          if (cancelled) return;
          if (Hls.isSupported()) {
            hls = new Hls({ maxBufferLength });
            hls.loadSource(src);
            hls.attachMedia(v);
            hls.on(Hls.Events.ERROR, (_event, data) => {
              if (data.fatal) {
                onFatalError?.(data);
              }
            });
          } else {
            // Last-resort fallback — most browsers without MSE.
            v.src = src;
          }
        })
        .catch((err) => {
          if (!cancelled) onFatalError?.(err);
        });

      return () => {
        cancelled = true;
        try {
          hls?.destroy();
        } catch {
          /* ignore */
        }
      };
    }, [src, maxBufferLength, onFatalError]);

    return <video ref={innerRef} poster={poster} {...rest} />;
  }
);

HlsVideo.displayName = 'HlsVideo';

export default HlsVideo;
