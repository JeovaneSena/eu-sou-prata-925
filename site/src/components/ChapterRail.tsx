import type {Ref} from 'react';
import {media, products} from '../content';
import {jumpToChapter} from '../lib/timeline';

const phases = [1, 3, 5];

export function Moon({index}: {index: number}) {
  return <img className="moon" alt="" src={media(`lua-${phases[index]}.png`)} />;
}

export function ChapterRail({ref}: {ref: Ref<HTMLDivElement>}) {
  return (
    <div ref={ref} className="chapter-rail" role="navigation" aria-label="Fases da coleção Luar">
      {products.map((product, index) => (
        <button key={product.id} type="button" data-ch aria-label={`${product.phase} · ${product.name}`}
          onClick={() => jumpToChapter(index)}>
          <Moon index={index} />
        </button>
      ))}
    </div>
  );
}
