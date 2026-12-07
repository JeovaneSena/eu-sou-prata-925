import type {Ref} from 'react';
import {specs, type Product} from '../content';
import {addToBag} from '../lib/bag';
import {formatPrice, installmentText, pixPrice} from '../lib/prices';
import {Moon} from './ChapterRail';

export function ProductCard({product, side, ref}: {
  product: Product;
  side: 'left' | 'right';
  ref: Ref<HTMLElement>;
}) {
  return (
    <article ref={ref} className={`film-card film-card--${side}`} data-product={product.id} data-lenis-prevent
      style={{visibility: 'hidden'}} aria-labelledby={`film-${product.id}`}>
      <div className="card-content">
        <div className="card-index label" data-k>
          <span>Nº{product.index} / 03</span><Moon index={Number(product.index) - 1} />
        </div>
        <div data-k>
          <h2 className="display" id={`film-${product.id}`}>{product.name}</h2>
          <p className="card-detail">{product.detail}</p>
        </div>
        <p className="card-specs" data-k>{specs}{product.measure && ` · ${product.measure}`}</p>
        <div className="card-price" data-k>
          <p className="display">{formatPrice(product.price)}</p>
          <p>{formatPrice(pixPrice(product.price))} no Pix (5% off)</p>
          <p>{installmentText(product.price)}</p>
        </div>
        <button className="button button-dark" type="button" onClick={(event) => addToBag(product.id, event.currentTarget)} data-k>
          Adicionar à sacola
        </button>
      </div>
    </article>
  );
}
