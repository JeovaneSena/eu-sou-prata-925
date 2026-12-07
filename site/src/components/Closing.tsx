import {media, products, setPrice} from '../content';
import {addToBag} from '../lib/bag';
import {formatPrice, pixPrice} from '../lib/prices';

export function Closing() {
  return (
    <section id="colecoes" className="closing" aria-labelledby="closing-title">
      <div className="closing-inner">
        <div className="moon-strip" aria-hidden>
          {[1, 2, 3, 4, 5].map((phase) => <img key={phase} src={media(`lua-${phase}.png`)} alt="" />)}
        </div>
        <h2 className="display" id="closing-title">Leve o <em>luar</em> inteiro</h2>
        <div className="collection">
          {products.map((product) => (
            <article key={product.id} className="collection-card">
              <div className="collection-image">
                <span className="label">Nº{product.index}</span>
                <img src={product.image} width={320} height={227} loading="lazy"
                  alt={`${product.name} · ${product.detail}`} />
              </div>
              <div className="collection-info">
                <h3 className="display">{product.name}</h3>
                <p>{product.detail}</p>
                <p className="collection-price">{formatPrice(product.price)} <small>{formatPrice(pixPrice(product.price))} no Pix</small></p>
              </div>
              <button type="button" className="button button-outline" onClick={(event) => addToBag(product.id, event.currentTarget)}
                aria-label={`Adicionar ${product.name} à sacola`}>Adicionar à sacola</button>
            </article>
          ))}
        </div>
        <div className="set-bar">
          <div>
            <h3 className="display">Conjunto · Brinco, colar &amp; anel</h3>
            <p>As três peças em Prata 925 legítima com garantia.</p>
          </div>
          <p className="set-price">{formatPrice(setPrice)} <small>{formatPrice(pixPrice(setPrice))} no Pix (5% off)</small></p>
          <button type="button" className="button button-silver" onClick={(event) => addToBag('conjunto', event.currentTarget)}>Levar o conjunto</button>
        </div>
      </div>
    </section>
  );
}
