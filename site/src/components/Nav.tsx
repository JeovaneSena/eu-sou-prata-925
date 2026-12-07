import {brand} from '../content';
import {bagCount, openBag, useBag} from '../lib/bag';
import {scrollToHash} from '../lib/scroll';

export function Nav() {
  return (
    <header className="site-nav">
      <a href="#top" className="nav-brand" aria-label={`${brand.name} · Início`} onClick={(event) => {
        event.preventDefault();
        scrollToHash('#top');
      }}>
        <img src={brand.logo} alt={brand.name} width={156} height={104} />
      </a>
      <nav aria-label="Menu principal">
        {[['#colecoes', 'Coleções'], ['#film', 'O Luar'], ['#garantia', 'Garantia']].map(([href, label]) => (
          <a key={href} href={href} onClick={(event) => {
            event.preventDefault();
            scrollToHash(href);
          }}>{label}</a>
        ))}
      </nav>
    </header>
  );
}

export function BagButton() {
  const count = bagCount(useBag());
  return (
    <button type="button" className="nav-bag label" onClick={(event) => openBag(event.currentTarget)}>
      <span className="bag-icon" aria-hidden /> Sacola ({count})
    </button>
  );
}
