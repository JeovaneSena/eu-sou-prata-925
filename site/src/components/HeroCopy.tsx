import type {Ref} from 'react';
import {hero, products} from '../content';
import {formatPrice} from '../lib/prices';
import {jumpToChapter} from '../lib/timeline';

export function HeroCopy({ref}: {ref: Ref<HTMLDivElement>}) {
  const ring = products[2];
  return (
    <div ref={ref} className="hero-copy absolute inset-0">
      <h1 className="display metal hero-title" data-out>
        <span>Nascida do <em>luar.</em></span>
        <span>Feita para <em>brilhar.</em></span>
      </h1>
      <p className="hero-line" data-out>{hero.line}</p>
      <button type="button" className="hero-teaser" onClick={() => jumpToChapter(2)} data-out>
        <span><small>Nº{ring.index}</small>Anel Solitário Zircônia <em>{formatPrice(ring.price)}</em></span>
        <img src={ring.image} alt="" width={110} height={110} />
      </button>
    </div>
  );
}
