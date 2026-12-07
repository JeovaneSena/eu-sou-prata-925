import {useEffect, useRef} from 'react';
import {FPS, FRAME_COUNT, frameUrl, loadFrames, type FrameSet} from '../lib/frames';
import {clamp, pinProgress, range} from '../lib/math';
import {onFrame} from '../lib/scroll';
import {CARDS, HERO_OUT, LANDINGS, OUTRO_IN, REMAP, RETURN_TO_OPENING, cardAmount, focalAt} from '../lib/timeline';
import {products} from '../content';
import {Nav} from './Nav';
import {HeroCopy} from './HeroCopy';
import {ProductCard} from './ProductCard';
import {Outro} from './Outro';
import {ChapterRail} from './ChapterRail';

const READY_AT = 14;

export function Stage({onProgress, reduced}: {onProgress: (loaded: number) => void; reduced: boolean}) {
  const root = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const outroRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    if (reduced) {
      onProgress(1);
      return;
    }
    const section = root.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d', {alpha: false});
    if (!ctx) {
      onProgress(1);
      return;
    }
    const mobile = window.matchMedia('(max-width: 767px)');
    const frames: (HTMLImageElement | undefined)[] = new Array(FRAME_COUNT);
    const pin = canvas.parentElement!;
    const hero = heroRef.current!;
    const outro = outroRef.current!;
    const rail = railRef.current!;
    const heroNodes = hero.querySelectorAll<HTMLElement>('[data-out]');
    const outroNodes = outro.querySelectorAll<HTMLElement>('[data-line]');
    const moons = rail.querySelectorAll<HTMLButtonElement>('[data-ch]');

    let set: FrameSet;
    let loader: ReturnType<typeof loadFrames>;
    let dirty = true;
    let previousProgress = -1;
    let previousIndex = -1;
    let chapter = -1;
    let width = 0;
    let height = 0;

    const load = () => {
      loader?.cancel();
      set = mobile.matches ? 'm' : 'd';
      frames.fill(undefined);
      previousIndex = -1;
      let loaded = 0;
      const holds = [0, ...LANDINGS.map((time) => Math.round(time * FPS))];
      loader = loadFrames(set, holds, frames, () => {
        loaded++;
        if (loaded <= READY_AT) onProgress(loaded / READY_AT);
        dirty = true;
      });
      dirty = true;
    };
    load();

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingQuality = 'high';
      dirty = true;
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    mobile.addEventListener('change', load);

    function nearest(index: number) {
      for (let distance = 0; distance < FRAME_COUNT; distance++) {
        const frame = frames[index - distance] ?? frames[index + distance];
        if (frame) return frame;
      }
    }

    const off = onFrame(() => {
      const {p, rect} = pinProgress(section);
      if (rect.top >= window.innerHeight || rect.bottom <= 0 || !width) return;
      if (!dirty && previousProgress === p) return;
      previousProgress = p;
      dirty = false;

      // A posição do Lenis já é suavizada. A câmera e os cartões leem o mesmo progresso.
      const time = REMAP.at(p);
      const index = clamp(Math.round(time * FPS), 0, FRAME_COUNT - 1);
      if (index !== previousIndex) {
        loader.prioritize(index);
        previousIndex = index;
      }
      const frame = nearest(index);
      const heroOut = range(p, ...HERO_OUT);
      hero.style.visibility = heroOut === 1 ? 'hidden' : 'visible';
      hero.inert = heroOut === 1;
      pin.toggleAttribute('data-past-hero', heroOut === 1);
      heroNodes.forEach((node, i) => {
        const fade = clamp((heroOut - i * .12) / .76);
        node.style.opacity = String(1 - fade);
        node.style.transform = `translateY(${-fade * 20}px)`;
      });

      const outroIn = range(p, ...OUTRO_IN);
      outro.style.visibility = outroIn ? 'visible' : 'hidden';
      outroNodes.forEach((node, i) => {
        node.style.transform = `translateY(${(1 - clamp((outroIn - i * .15) / .85)) * 115}%)`;
      });

      let x = 0;
      let drawWidth = width;
      let drawHeight = height;
      let active = -1;
      CARDS.forEach((window, i) => {
        const card = cardRefs.current[i]!;
        // Em rede lenta, aguarde o quadro correto se o scroll saltar direto para o cartão.
        const amount = frames[Math.round(LANDINGS[i] * FPS)] ? cardAmount(p, window) : 0;
        const offset = (1 - amount) * 115;
        card.style.transform = mobile.matches
          ? `translate3d(0,${offset}%,0)`
          : `translate3d(${window.side === 'left' ? -offset : offset}%,0,0)`;
        card.style.visibility = amount > 0 ? 'visible' : 'hidden';
        card.inert = amount < .8;
        if (amount === 0) return;
        active = i;
        if (mobile.matches) {
          drawHeight = Math.max(height * .24, height - card.offsetHeight * amount);
        } else {
          const gutter = window.side === 'left' ? card.offsetLeft : width - card.offsetLeft - card.offsetWidth;
          const occupied = (card.offsetWidth + gutter) * amount;
          drawWidth -= occupied;
          if (window.side === 'left') x = occupied;
        }
      });

      rail.style.setProperty('--rail-bottom', `${height - drawHeight + 4}px`);
      if (active !== chapter) {
        chapter = active;
        moons.forEach((moon, i) => {
          moon.toggleAttribute('data-on', i === chapter);
          if (i === chapter) moon.setAttribute('aria-current', 'step');
          else moon.removeAttribute('aria-current');
        });
      }

      if (!frame) return;
      const draw = (image: HTMLImageElement, at: number) => {
        const [fx, fy] = focalAt(at, set);
        const scale = Math.max(drawWidth / image.naturalWidth, drawHeight / image.naturalHeight);
        const sourceWidth = drawWidth / scale;
        const sourceHeight = drawHeight / scale;
        const sx = clamp(fx * image.naturalWidth - sourceWidth / 2, 0, image.naturalWidth - sourceWidth);
        const sy = clamp(fy * image.naturalHeight - sourceHeight / 2, 0, image.naturalHeight - sourceHeight);
        ctx.drawImage(image, sx, sy, sourceWidth, sourceHeight, x, 0, drawWidth, drawHeight);
      };
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, width, height);
      draw(frame, time);
      const opening = frames[0];
      const returnAmount = range(p, ...RETURN_TO_OPENING);
      if (opening && returnAmount > 0) {
        ctx.globalAlpha = returnAmount;
        draw(opening, 0);
        ctx.globalAlpha = 1;
      }
      if (outroIn) {
        ctx.fillStyle = `rgba(5,5,5,${outroIn * .56})`;
        ctx.fillRect(0, 0, width, height);
      }
    });

    return () => {
      off();
      loader.cancel();
      observer.disconnect();
      mobile.removeEventListener('change', load);
      hero.style.visibility = '';
      hero.inert = false;
      pin.removeAttribute('data-past-hero');
      heroNodes.forEach((node) => {
        node.style.opacity = '';
        node.style.transform = '';
      });
    };
  }, [onProgress, reduced]);

  return (
    <section ref={root} id="film" aria-label="Filme da coleção Luar" className={reduced ? 'film film--still' : 'film'}>
      <div className="film-pin">
        <picture className="film-poster" aria-hidden>
          <source media="(max-width: 767px)" srcSet={frameUrl('m', 0)} />
          <img src={frameUrl('d', 0)} alt="" fetchPriority="high" />
        </picture>
        {!reduced && <canvas ref={canvasRef} aria-hidden />}
        <div className="film-shade" aria-hidden />
        <Nav />
        <HeroCopy ref={heroRef} />
        {!reduced && (
          <>
            <Outro ref={outroRef} />
            {products.map((product, i) => (
              <ProductCard key={product.id} ref={(el) => {cardRefs.current[i] = el;}}
                product={product} side={CARDS[i].side} />
            ))}
            <ChapterRail ref={railRef} />
          </>
        )}
      </div>
    </section>
  );
}
