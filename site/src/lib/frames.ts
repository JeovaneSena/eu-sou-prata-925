import {FILM} from './film.generated';

/**
 * The film runs off a decoded WebP frame sequence rather than a <video>:
 * scrubbing a <video> means async seeks that drop under fast scrolling, while
 * pre-decoded bitmaps make picking a frame an array index.
 *
 * Source: one film of five shots chained through the
 * keyframes (abertura → rosto → brinco → colar → anel).
 */

export const FRAME_COUNT = FILM.count;
export const FPS = FILM.fps;
export const DURATION = (FRAME_COUNT - 1) / FPS;

export type FrameSet = 'd' | 'm';

export const frameUrl = (set: FrameSet, i: number) =>
  `${import.meta.env.BASE_URL}frames/${set}/c${String(i + 1).padStart(3, '0')}.webp`;

function loadOne(src: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
  return img.decode().then(() => img);
}

/** Keep chapter frames and coarse samples ready, then decode around the current position. */
export function loadFrames(
  set: FrameSet,
  priority: number[],
  frames: (HTMLImageElement | undefined)[],
  onFrame: () => void,
) {
  const anchors = new Set([...priority, FRAME_COUNT - 1]);
  for (let i = 0; i < FRAME_COUNT; i += 32) anchors.add(i);
  const pending = new Set<number>();
  const failed = new Set<number>();
  const ready = new Set<number>();
  const radius = 14;
  let center = 0;
  let direction = 1;
  let started = false;
  let cancelled = false;
  let queue: number[] = [];

  const wanted = (i: number) => {
    const offset = (i - center) * direction;
    return anchors.has(i) || (offset >= -radius && offset <= radius * 2);
  };

  const fetchFrame = async (i: number) => {
    pending.add(i);
    try {
      const img = await loadOne(frameUrl(set, i));
      if (!cancelled && wanted(i)) {
        frames[i] = img;
        ready.add(i);
        onFrame();
      }
    } catch {
      // A missing frame just means its neighbour gets painted instead.
      failed.add(i);
    } finally {
      pending.delete(i);
      if (!cancelled && started) pump();
    }
  };

  function pump() {
    while (pending.size < 6 && queue.length) {
      const i = queue.shift()!;
      if (!ready.has(i) && !pending.has(i) && !failed.has(i)) void fetchFrame(i);
    }
  }

  function prioritize(index: number) {
    const delta = index - center;
    if (delta !== 0) direction = Math.sign(delta);
    const step = Math.min(6, Math.max(1, Math.abs(delta)));
    center = index;
    for (const i of ready) {
      if (wanted(i)) continue;
      frames[i] = undefined;
      ready.delete(i);
    }
    // Pick frames the camera is likely to reach while this batch decodes.
    const nearby = [index];
    for (let offset = step; offset <= radius * 2; offset += step) {
      nearby.push(index + offset * direction);
    }
    for (let offset = 1; offset <= radius; offset++) {
      nearby.push(index + offset * direction, index - offset * direction);
    }
    queue = [...priority, ...nearby, ...anchors].filter((i) => i >= 0 && i < FRAME_COUNT);
    if (started) pump();
  }

  // The hero frame alone first, so it paints before anything competes.
  prioritize(0);
  void fetchFrame(0).then(() => {
    if (cancelled) return;
    started = true;
    pump();
  });

  return {
    prioritize,
    cancel() { cancelled = true; },
  };
}
