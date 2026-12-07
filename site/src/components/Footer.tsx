import {useState} from 'react';
import {brand} from '../content';

export function Footer() {
  const [notice, setNotice] = useState('');

  return (
    <footer className="footer">
      <div className="footer-inner">
        <img className="footer-logo" src={brand.logo} alt={brand.name} width={650} height={430} loading="lazy" />
        <div className="footer-info">
          <div id="garantia">
            <h2 className="label">Garantia</h2>
            <p>Peças em Prata 925 legítima com garantia.</p>
          </div>
          <div>
            <h2 className="label">Atendimento</h2>
            {/* TODO: inserir o número comercial para abrir a conversa. */}
            <button type="button" className="footer-link" onClick={() => setNotice('WhatsApp em preparação.')}>WhatsApp</button>
          </div>
          <div>
            <h2 className="label">Newsletter</h2>
            {/* TODO: integrar a lista de e-mails da marca. */}
            <form className="newsletter" onSubmit={(event) => {
              event.preventDefault();
              setNotice('Cadastro da newsletter em preparação.');
            }}>
              <input type="email" aria-label="Seu e-mail" placeholder="Seu e-mail" autoComplete="email" required />
              <button type="submit">Inscrever</button>
            </form>
          </div>
        </div>
        <p role="status" className="footer-status">{notice}</p>
      </div>
    </footer>
  );
}
