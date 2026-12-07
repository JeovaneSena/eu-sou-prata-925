export const media = (file: string) => `${import.meta.env.BASE_URL}media/${file}`;

export const brand = {
  name: 'eu sou PRATA 925',
  logo: media('logo.png'),
};

export const specs = 'Prata 925 legítima · Zircônia · Antialérgica · Garantia';

export const hero = {
  line: 'Prata 925 legítima · Zircônia cristal · Brilho noturno.',
};

export type Product = {
  id: string;
  index: string;
  name: string;
  detail: string;
  measure?: string;
  phase: string;
  image: string;
  price: number;
};

// TODO: trocar os recortes da proposta por fotos reais e aplicar os preços de venda.
export const products: Product[] = [
  {
    id: 'brinco',
    index: '01',
    name: 'Brinco Virginia',
    detail: 'Clássico Zircônia 8mm',
    measure: '8 mm',
    phase: 'Lua crescente',
    image: media('brinco.webp'),
    price: 2990,
  },
  {
    id: 'colar',
    index: '02',
    name: 'Colar Veneziana',
    detail: 'Corrente 45cm',
    measure: '45 cm',
    phase: 'Lua cheia',
    image: media('colar.webp'),
    price: 5880,
  },
  {
    id: 'anel',
    index: '03',
    name: 'Anel Solitário',
    detail: 'Zircônia Cristal',
    phase: 'Lua minguante',
    image: media('anel.webp'),
    price: 3598,
  },
];

export const setPrice = products.reduce((sum, product) => sum + product.price, 0);
