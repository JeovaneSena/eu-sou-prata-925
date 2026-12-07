const brl = new Intl.NumberFormat('pt-BR', {style: 'currency', currency: 'BRL'});

export const formatPrice = (cents: number) => brl.format(cents / 100);

// Os valores Pix da proposta arredondam o total para baixo, ao centavo.
export const pixPrice = (cents: number) => Math.floor(cents * 95 / 100);

export function installments(cents: number) {
  const regular = Math.round(cents / 4);
  return [regular, regular, regular, cents - regular * 3];
}

export function installmentText(cents: number) {
  const [regular, , , last] = installments(cents);
  return regular === last
    ? `4x de ${formatPrice(regular)} sem juros`
    : `4x sem juros (3 de ${formatPrice(regular)} e 1 de ${formatPrice(last)})`;
}
