import {createRemap, type Beat} from './timeRemap';
import {DURATION, FPS, type FrameSet} from './frames';
import {FILM} from './film.generated';
import {easeOutCubic, lerp, range} from './math';
import {scrollToY} from './scroll';

const FACE = FILM.ends[0] / FPS;
const HOLD = 3 / FPS;
export const LANDINGS = [FILM.ends[1] / FPS, FILM.ends[2] / FPS, DURATION - HOLD] as const;

export const BEATS: Beat[] = [
  [0, 0], [.04, 0], [.158, FACE],
  [.25, LANDINGS[0]], [.38, LANDINGS[0] + HOLD],
  [.472, LANDINGS[1]], [.602, LANDINGS[1] + HOLD],
  [.71, LANDINGS[2]], [.84, DURATION], [1, DURATION],
];

export const REMAP = createRemap(BEATS, DURATION);

type CardWindow = {inA: number; inB: number; outA: number; outB: number; side: 'left' | 'right'};

export const CARDS: CardWindow[] = [
  {inA: .25, inB: .28, outA: .35, outB: .38, side: 'left'},
  {inA: .472, inB: .502, outA: .572, outB: .602, side: 'left'},
  {inA: .71, inB: .74, outA: .81, outB: .84, side: 'left'},
];

export function cardAmount(u: number, w: CardWindow) {
  if (u <= w.inA || u >= w.outB) return 0;
  if (u < w.inB) return easeOutCubic(range(u, w.inA, w.inB));
  return 1 - range(u, w.outA, w.outB) ** 3;
}

export function jumpToChapter(index: number) {
  const film = document.querySelector<HTMLElement>('#film');
  const card = CARDS[index];
  if (!film || !card) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.getElementById('colecoes')?.scrollIntoView();
    return;
  }
  const rect = film.getBoundingClientRect();
  scrollToY(window.scrollY + rect.top + (rect.height - window.innerHeight) * (card.inB + .012), false);
}

export const HERO_OUT = [.035, .135] as const;
export const OUTRO_IN = [.935, .995] as const;
export const RETURN_TO_OPENING = [.85, .965] as const;

// Eixo das joias nos recortes horizontal e vertical.
export const FOCAL: Record<FrameSet, [t: number, x: number, y: number][]> = {
  d: [
    [0, .53, .52], [FACE, .72, .34], [LANDINGS[0], .735, .47],
    [LANDINGS[1], .66, .58], [LANDINGS[2], .735, .51], [DURATION, .735, .51],
  ],
  m: [
    [0, .50, .48], [FACE, .57, .35], [LANDINGS[0], .77, .47],
    [LANDINGS[1], .53, .58], [LANDINGS[2], .77, .51], [DURATION, .77, .51],
  ],
};

export function focalAt(time: number, set: FrameSet): [number, number] {
  const points = FOCAL[set];
  let i = 0;
  while (i < points.length - 2 && time > points[i + 1][0]) i++;
  const [start, x, y] = points[i];
  const [end, nextX, nextY] = points[i + 1];
  const t = range(time, start, end);
  return [lerp(x, nextX, t), lerp(y, nextY, t)];
}
