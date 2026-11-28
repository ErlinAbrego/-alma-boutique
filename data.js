/* ALMA Boutique — catálogo de ejemplo.
   Para usar fotos reales del cliente, reemplace el valor de "img" por la ruta de la foto,
   por ejemplo: img:'img/ (carpeta nueva)vestido-satinado.jpg' */
window.ALMA = (() => {
  const U = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=70`;
  const STORE = {
    name: 'ALMA Boutique', phone: '+504 9999-0000', wa: '50499990000', email: 'hola@almaboutique.hn',
    address: 'Col. Palmira, Av. República de Chile, Tegucigalpa', hours: 'Lunes a sábado, 9:00 a.m. – 7:00 p.m.',
    freeShip: 1500, shipCost: 120, shipCostOther: 180, isv: 0.15
  };
  const CATS = {
    mascarillas: { n: 'Mascarillas faciales', file: 'mascarillas.html', img: U('photo-1570172619644-dfd03ed5d881'),
      lead: 'Mascarillas coreanas y americanas, originales, para hidratar, limpiar y dar luz a tu piel.',
      sub: ['Hidratantes', 'Arcilla y detox', 'De tela', 'Ojos y labios'] },
    ropa: { n: 'Ropa', file: 'ropa.html', img: U('photo-1483985988355-763728e1935b'),
      lead: 'Vestidos, blusas, pantalones y pijamas para cada momento de tu semana.',
      sub: ['Vestidos', 'Blusas', 'Pantalones', 'Pijamas'] },
    accesorios: { n: 'Accesorios', file: 'accesorios.html', img: U('photo-1584917865442-de89df76afd3'),
      lead: 'Bolsos, joyería, lentes y detalles para el cabello que completan cualquier look.',
      sub: ['Bolsos', 'Joyería', 'Lentes', 'Cabello'] }
  };
  const S = ['XS', 'S', 'M', 'L', 'XL'];
  const raw = [
    // mascarillas
    ['Mascarilla hidratante de ácido hialurónico', 'mascarillas', 'Hidratantes', 189, 0, 'photo-1596755389378-c31d21fd1273', 'Nuevo', 'Hidratación profunda en 15 minutos. Ideal para piel seca o deshidratada por el sol y el aire acondicionado.', ['Ácido hialurónico y pantenol', 'Para todo tipo de piel', 'Uso: 2 a 3 veces por semana', 'Contenido: 1 unidad de 25 ml']],
    ['Mascarilla de arcilla rosa purificante', 'mascarillas', 'Arcilla y detox', 349, 420, 'photo-1608248597279-f99d160bfcbc', 'Oferta', 'Arcilla rosa francesa que limpia poros sin resecar. Deja la piel suave y con un tono uniforme.', ['Arcilla rosa y agua de rosas', 'Piel mixta a grasa', 'Uso: 1 a 2 veces por semana', 'Frasco de 100 g']],
    ['Set 5 mascarillas de tela vitamina C', 'mascarillas', 'De tela', 259, 0, 'photo-1598440947619-2c35fc9aa908', '', 'Cinco mascarillas de tela con vitamina C para iluminar y reducir manchas.', ['Vitamina C y niacinamida', 'Piel opaca o con manchas', 'Uso: 20 minutos', '5 unidades']],
    ['Parches de hidrogel para ojeras', 'mascarillas', 'Ojos y labios', 229, 0, 'photo-1620916566398-39f1143ab7be', 'Top', 'Parches de hidrogel con cafeína que desinflaman y refrescan el contorno de ojos.', ['Cafeína y colágeno', '60 parches (30 usos)', 'Guardar en refrigeración para más frescura']],
    ['Mascarilla nocturna de colágeno', 'mascarillas', 'Hidratantes', 399, 0, 'photo-1612817288484-6f916006741a', '', 'Se aplica antes de dormir y trabaja toda la noche. Amaneces con la piel firme y luminosa.', ['Colágeno marino', 'No se enjuaga', 'Tarro de 80 ml']],
    ['Mascarilla exfoliante de carbón', 'mascarillas', 'Arcilla y detox', 279, 0, 'photo-1556228578-8c89e6adf883', '', 'Carbón activado que absorbe el exceso de grasa y elimina impurezas.', ['Carbón activado y té verde', 'Piel grasa', 'Tubo de 120 ml']],
    ['Mascarilla de tela de aloe vera', 'mascarillas', 'De tela', 79, 0, 'photo-1571781926291-c477ebfd024b', '', 'Calma y refresca la piel después del sol.', ['Aloe vera 90%', 'Piel sensible', '1 unidad']],
    ['Mascarilla de labios con miel', 'mascarillas', 'Ojos y labios', 199, 0, 'photo-1617897903246-719242758050', 'Nuevo', 'Mascarilla de noche para labios resecos con miel y manteca de karité.', ['Miel y karité', 'Tarro de 20 g']],
    // ropa
    ['Vestido midi satinado', 'ropa', 'Vestidos', 1290, 1590, 'photo-1595777457583-95e059d581b8', 'Oferta', 'Vestido midi de satín con caída suave y tirantes ajustables. Perfecto para eventos y cenas.', ['Satín de poliéster', 'Largo midi', 'Lavado a mano'], S, [['Vino', '#6b1d3a'], ['Negro', '#1d1d1d'], ['Champaña', '#e8d3b0']]],
    ['Vestido floral de verano', 'ropa', 'Vestidos', 990, 0, 'photo-1572804013309-59a88b7e92f1', 'Nuevo', 'Vestido fresco con estampado floral y escote en V, para el calor de Honduras.', ['Viscosa 100%', 'Forro interior', 'Lavado en frío'], S, [['Floral rosa', '#f1a7b5'], ['Floral azul', '#8fb3d9']]],
    ['Vestido camisero de lino', 'ropa', 'Vestidos', 1150, 0, 'photo-1581044777550-4cfa60707c03', '', 'Vestido camisero con cinturón, cómodo para la oficina o el fin de semana.', ['Lino y algodón', 'Cinturón incluido'], S, [['Arena', '#d8c3a5'], ['Blanco', '#f5f5f0']]],
    ['Blusa de lino manga globo', 'ropa', 'Blusas', 690, 0, 'photo-1551163943-3f6a855d1153', 'Top', 'Blusa ligera con mangas globo y botones al frente.', ['Lino', 'Corte holgado'], S, [['Blanco', '#f5f5f0'], ['Rosa', '#f1c4c9']]],
    ['Blusa básica de algodón', 'ropa', 'Blusas', 450, 0, 'photo-1525507119028-ed4c629a60a3', '', 'La básica que combina con todo. Algodón suave que no transparenta.', ['Algodón peinado', 'Cuello redondo'], S, [['Blanco', '#f5f5f0'], ['Negro', '#1d1d1d'], ['Beige', '#d9c2a7']]],
    ['Jeans tiro alto wide leg', 'ropa', 'Pantalones', 1150, 0, 'photo-1541099649105-f69ad21f3246', 'Top', 'Jeans de tiro alto y pierna ancha que estilizan la figura.', ['Denim con 2% elastano', 'Tiro alto'], ['24', '26', '28', '30', '32'], [['Azul medio', '#5b7fa6'], ['Azul claro', '#9db7d3']]],
    ['Pantalón sastre de pinzas', 'ropa', 'Pantalones', 980, 0, 'photo-1594633312681-425c7b97ccd1', '', 'Pantalón de vestir con pinzas y caída recta.', ['Poliéster con viscosa', 'Bolsillos laterales'], S, [['Negro', '#1d1d1d'], ['Camel', '#b58a5a']]],
    ['Pijama de satén dos piezas', 'ropa', 'Pijamas', 890, 0, 'photo-1434389677669-e08b4cac3105', 'Nuevo', 'Pijama de satén con camisa y pantalón largo, suave y fresca.', ['Satín', 'Ribete en contraste'], S, [['Rosa', '#f1c4c9'], ['Vino', '#6b1d3a']]],
    // accesorios
    ['Bolso de mano estructurado', 'accesorios', 'Bolsos', 1490, 0, 'photo-1548036328-c9fa89d128fa', 'Nuevo', 'Bolso de mano rígido con asa superior y correa larga desmontable.', ['Cuero sintético', '25 × 18 × 10 cm', 'Correa ajustable'], null, [['Camel', '#b58a5a'], ['Negro', '#1d1d1d']]],
    ['Bolso tote de cuero', 'accesorios', 'Bolsos', 1790, 1990, 'photo-1590874103328-eac38a683ce7', 'Oferta', 'Tote amplio para laptop de hasta 14", con bolsillo interior con zíper.', ['Cuero', '38 × 30 × 12 cm'], null, [['Café', '#6e4a2f'], ['Negro', '#1d1d1d']]],
    ['Cartera clutch de noche', 'accesorios', 'Bolsos', 690, 0, 'photo-1566150905458-1bf1fc113f0d', '', 'Clutch con cadena dorada para bodas y eventos.', ['Satín', 'Cadena desmontable'], null, [['Dorado', '#c9a24b'], ['Plateado', '#c0c0c0']]],
    ['Aretes de perla dorados', 'accesorios', 'Joyería', 390, 0, 'photo-1535632066927-ab7c9ab60908', '', 'Aretes con perla sintética y baño de oro de 18 k.', ['Baño de oro 18 k', 'Hipoalergénicos']],
    ['Collar minimalista baño de oro', 'accesorios', 'Joyería', 520, 0, 'photo-1599643478518-a784e5dc4c8f', 'Top', 'Collar fino con dije, para usar solo o combinar con otros.', ['Acero inoxidable con baño de oro', 'Largo 45 cm']],
    ['Lentes de sol cat eye', 'accesorios', 'Lentes', 650, 0, 'photo-1511499767150-a48a237f0083', '', 'Lentes con protección UV400 y estuche incluido.', ['Protección UV400', 'Estuche y paño'], null, [['Carey', '#7a4a2a'], ['Negro', '#1d1d1d']]],
    ['Lentes de sol redondos', 'accesorios', 'Lentes', 590, 0, 'photo-1572635196237-14b3f281503f', 'Nuevo', 'Montura metálica ligera con lentes degradados.', ['Protección UV400', 'Montura metálica']],
    ['Set de pinzas para cabello', 'accesorios', 'Cabello', 180, 0, 'photo-1487412947147-5cebf100ffc2', '', 'Set de 6 pinzas en tonos neutros.', ['6 piezas', 'Acetato']]
  ];
  const slug = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const PRODUCTS = raw.map((r, i) => ({ id: i + 1, n: r[0], slug: slug(r[0]), c: r[1], s: r[2], p: r[3], o: r[4], img: U(r[5]), t: r[6], d: r[7], det: r[8] || [], sizes: r[9] || null, colors: r[10] || null, stock: 3 + ((i * 7) % 12) }));
  const SLIDES = [
    { eb: 'Colección de belleza', t: 'Tu piel merece una pausa', d: 'Mascarillas faciales originales, con envío a todo Honduras.', href: 'mascarillas.html', img: U('photo-1487412947147-5cebf100ffc2') },
    { eb: 'Nueva temporada', t: 'Lo nuevo en ropa ya llegó', d: 'Vestidos, blusas y pijamas pensados para tu día a día.', href: 'ropa.html', img: U('photo-1490481651871-ab68de25d43d') },
    { eb: 'Accesorios', t: 'El detalle que lo cambia todo', d: 'Bolsos, joyería y lentes para completar tu look.', href: 'accesorios.html', img: U('photo-1445205170230-053b83016050') }
  ];
  const DEPTS = ['Atlántida', 'Choluteca', 'Colón', 'Comayagua', 'Copán', 'Cortés', 'El Paraíso', 'Francisco Morazán', 'Gracias a Dios', 'Intibucá', 'Islas de la Bahía', 'La Paz', 'Lempira', 'Ocotepeque', 'Olancho', 'Santa Bárbara', 'Valle', 'Yoro'];
  const COUPONS = { ALMA10: { pct: 10, label: '10% de descuento' }, BIENVENIDA: { pct: 15, label: '15% primera compra' } };
  return { U, STORE, CATS, PRODUCTS, SLIDES, DEPTS, COUPONS, NEW_IMG: U('photo-1515886657613-9f3515b0c78f'), SALE_IMG: U('photo-1445205170230-053b83016050'), ABOUT_IMG: U('photo-1441984904996-e0b6ba687e04') };
})();
