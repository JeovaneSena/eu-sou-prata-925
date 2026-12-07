import {useEffect, useRef, useState} from 'react';
import {products, setPrice} from '../content';
import {bagCount, bagStore, useBag, useBagOpen} from '../lib/bag';
import {formatPrice, installmentText, pixPrice} from '../lib/prices';

const items = [...products, {id: 'conjunto', name: 'Conjunto · Brinco, colar & anel', image: '', price: setPrice}];

export function BagDrawer() {
  const dialog = useRef<HTMLDialogElement>(null);
  const bag = useBag();
  const open = useBagOpen();
  const [checkout, setCheckout] = useState(false);
  const total = items.reduce((sum, item) => sum + item.price * (bag[item.id] ?? 0), 0);

  useEffect(() => {
    const panel = dialog.current!;
    if (open && !panel.open) panel.showModal();
    if (!open && panel.open) panel.close();
  }, [open]);

  function closeBag() {
    setCheckout(false);
    bagStore.setOpen(false);
  }

  return (
    <dialog ref={dialog} className="bag-drawer" aria-labelledby="bag-title" data-lenis-prevent
      onClose={closeBag} onClick={(event) => {
        if (event.target === event.currentTarget) closeBag();
      }}>
      <div className="bag-panel">
        <header>
          <h2 className="display" id="bag-title">Sacola ({bagCount(bag)})</h2>
          <button className="bag-close" type="button" aria-label="Fechar sacola" onClick={closeBag}>×</button>
        </header>
        <div className="bag-items">
          {total === 0 && <p>Sua sacola está vazia.</p>}
          {items.filter((item) => bag[item.id] > 0).map((item) => {
            const quantity = bag[item.id];
            return (
              <article className="bag-item" key={item.id}>
                {item.image && <img src={item.image} alt="" width={64} height={64} />}
                <div>
                  <h3>{item.name}</h3>
                  <p>{formatPrice(item.price * quantity)}</p>
                  <div className="quantity">
                    <button type="button" aria-label={`Diminuir quantidade de ${item.name}`}
                      onClick={() => bagStore.set(item.id, quantity - 1)}>−</button>
                    <span aria-live="polite">{quantity}</span>
                    <button type="button" aria-label={`Aumentar quantidade de ${item.name}`}
                      onClick={() => bagStore.set(item.id, quantity + 1)}>+</button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        {total > 0 && (
          <div className="bag-total">
            <p><strong>Subtotal</strong><strong>{formatPrice(total)}</strong></p>
            <p>{formatPrice(pixPrice(total))} no Pix (5% off)</p>
            <p>{installmentText(total)}</p>
            {/* TODO: conectar a plataforma de checkout quando definida. */}
            <button type="button" className="button button-dark" onClick={() => setCheckout(true)}>Finalizar compra</button>
            {checkout && <p role="status">Checkout em preparação.</p>}
          </div>
        )}
      </div>
    </dialog>
  );
}
