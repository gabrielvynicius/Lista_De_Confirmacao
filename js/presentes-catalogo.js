const slug = (t) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-");
const q = (t) => ({
  ml: "https://lista.mercadolivre.com.br/" + slug(t),
  shopee: "https://shopee.com.br/search?keyword=" + encodeURIComponent(t),
  amazon: "https://www.amazon.com.br/s?k=" + encodeURIComponent(t),
  magalu:
    "https://www.magazineluiza.com.br/busca/" + encodeURIComponent(t).replace(/%20/g, "+") + "/",
});
const P = (nome, cat, cor, emoji, desc, preco, busca) => ({
  nome,
  cat,
  cor,
  emoji,
  desc,
  preco,
  ...q(busca || nome),
});
const M = (p, u) => ({ ...p, ml: u });
const S = (p, u) => ({ ...p, shopee: u });
const originais = [
  S(
    M(
      P(
        "Liquidificador",
        "Cozinha",
        "Preto",
        "🥤",
        "Com copo de vidro e moedor.",
        150,
        "liquidificador",
      ),
      "https://meli.la/2m5Z2tn",
    ),
    "https://s.shopee.com.br/9fMTuhzJTJ",
  ),
  S(
    M(
      P(
        "Air fryer",
        "Cozinha",
        "Preto",
        "🍟",
        "Philco Redstone 6,5 L, com visor.",
        350,
        "air fryer",
      ),
      "https://meli.la/2tU2ETu",
    ),
    "https://s.shopee.com.br/9V33iOzwoI",
  ),
  S(
    M(
      P(
        "Jogo de panelas",
        "Cozinha",
        "Preto",
        "🍲",
        "Antiaderente, 5 peças.",
        340,
        "jogo de panelas antiaderente",
      ),
      "https://meli.la/1N5wWvZ",
    ),
    "https://s.shopee.com.br/9KjdW60a9H",
  ),
  S(
    M(
      P(
        "Chaleira elétrica",
        "Cozinha",
        "Preto",
        "🫖",
        "Mondial, 1,7 L, 1200W.",
        140,
        "chaleira eletrica mondial",
      ),
      "https://www.mercadolivre.com.br/chaleira-eletrica-pratic-control-17l-mondial-preto-1200w-ce-17-bc/p/MLB61655502",
    ),
    "https://s.shopee.com.br/6VPS8tBMtk",
  ),
  S(
    M(
      P("Cafeteira elétrica", "Cozinha", "Preto", "☕", "Para as manhãs a dois.", 150),
      "https://meli.la/1TP3C4m",
    ),
    "https://s.shopee.com.br/6L61waC0Ej",
  ),
  S(
    P(
      "Forno elétrico",
      "Cozinha",
      "Preto",
      "🍕",
      "Forno de bancada, 44 litros.",
      450,
      "forno eletrico de bancada 44 litros",
    ),
    "https://s.shopee.com.br/8AXgOIwHAL",
  ),
  S(
    P(
      "Micro-ondas 20 L",
      "Cozinha",
      "Inox",
      "📟",
      "Prático para o dia a dia.",
      580,
      "micro-ondas 20 litros",
    ),
    "https://s.shopee.com.br/8Kr6abvdpO",
  ),
  S(
    P("Sanduicheira", "Cozinha", "Preto", "🥪", "Lanches rápidos.", 110),
    "https://s.shopee.com.br/8VAWmuv0UR",
  ),
  S(
    P("Frigideira antiaderente", "Cozinha", "Inox", "🍳", "Com tampa de vidro.", 110),
    "https://s.shopee.com.br/9zzKZfpIRk",
  ),
  S(
    P(
      "Assadeiras antiaderentes",
      "Cozinha",
      "Preto",
      "🥘",
      "Kit com 3 peças.",
      120,
      "kit assadeiras antiaderentes",
    ),
    "https://s.shopee.com.br/AAIklyof6n",
  ),
  S(
    P(
      "Jogo de facas",
      "Cozinha",
      "Inox",
      "🔪",
      "Aço inox, com suporte.",
      140,
      "jogo de facas cozinha inox",
    ),
    "https://s.shopee.com.br/80EGC5PCyi",
  ),
  S(
    P(
      "Tábua de corte de bambu",
      "Cozinha",
      "Bambu",
      "🪵",
      "Grande, com canaleta.",
      70,
      "tabua de corte bambu",
    ),
    "https://s.shopee.com.br/8AXgOOOZdl",
  ),
  S(
    P(
      "Escorredor de louça",
      "Cozinha",
      "Inox",
      "🧽",
      "Inox, com porta-talheres.",
      130,
      "escorredor de louca inox",
    ),
    "https://s.shopee.com.br/8Kr6ahNwIo",
  ),
  S(
    P(
      "Utensílios de silicone",
      "Cozinha",
      "Inox",
      "🥄",
      "Cabos de madeira, 12 peças.",
      100,
      "kit utensilios silicone cabo madeira",
    ),
    "https://s.shopee.com.br/8VAWn0NIxr",
  ),
  S(
    P(
      "Potes de vidro",
      "Cozinha",
      "Bambu",
      "🫙",
      "Tampa de bambu, kit com 5.",
      130,
      "potes vidro tampa bambu",
    ),
    "https://s.shopee.com.br/7KyZOrRkKe",
  ),
  S(
    M(
      P("Faqueiro", "Mesa", "Inox", "🍴", "Cabo preto, 24 peças.", 160, "faqueiro inox cabo preto"),
      "https://meli.la/1rZH5Tn",
    ),
    "https://s.shopee.com.br/4VeO1m9JXe",
  ),
  S(
    P(
      "Jogo de copos",
      "Mesa",
      "Branco",
      "🥛",
      "Vidro transparente, 6 peças.",
      60,
      "jogo de copos vidro",
    ),
    "https://s.shopee.com.br/4LKxpT9wsd",
  ),
  S(
    M(
      P(
        "Jogo de pratos",
        "Mesa",
        "Branco",
        "🍽️",
        "Vidro opalino branco, 16 peças.",
        230,
        "aparelho de jantar vidro branco opalino",
      ),
      "https://www.mercadolivre.com.br/aparelho-de-jantar-kit-com-16-pecas-em-vidro-branco-jogo-pratos-raso-fundo-e-bowl-opalino-mesa-resistente-luxo/p/MLB75641093",
    ),
    "https://s.shopee.com.br/4qHEQO82rk",
  ),
  S(
    P(
      "Xícaras com pires",
      "Mesa",
      "Branco",
      "☕",
      "Conjunto de 6 xícaras.",
      140,
      "xicaras com pires brancas",
    ),
    "https://s.shopee.com.br/4VeO1rkxgh",
  ),
  S(
    P("Taças de vinho", "Mesa", "Branco", "🍷", "Cristal, 6 peças.", 90, "tacas de vinho"),
    "https://s.shopee.com.br/4fxoEAkKLk",
  ),
  S(
    P("Jarra de vidro", "Mesa", "Branco", "🫗", "Para água e sucos.", 60, "jarra de vidro"),
    "https://s.shopee.com.br/4qHEQTjh0n",
  ),
  S(
    P("Jogo americano", "Mesa", "Bambu", "🟫", "Bambu, 4 peças.", 60, "jogo americano bambu"),
    "https://s.shopee.com.br/50aecmj3fq",
  ),
  S(
    P(
      "Moedor de sal e pimenta",
      "Mesa",
      "Inox",
      "🧂",
      "Madeira, par.",
      80,
      "moedor sal pimenta madeira",
    ),
    "https://s.shopee.com.br/5Au4p5iQKt",
  ),
  S(
    P("Lixeira com pedal", "Casa", "Inox", "🗑️", "Aço inox, 5 litros.", 90, "lixeira inox pedal"),
    "https://s.shopee.com.br/4B1XdHy8jT",
  ),
  S(
    P("Ferro de passar", "Casa", "Branco", "👔", "A vapor, base antiaderente.", 150),
    "https://s.shopee.com.br/50aecouy2e",
  ),
  S(
    P(
      "Tábua de passar roupa",
      "Casa",
      "Preto",
      "🧺",
      "Altura ajustável.",
      150,
      "tabua de passar roupa",
    ),
    "https://s.shopee.com.br/1LhMG7Yzum",
  ),
  S(
    P("Aspirador de pó", "Casa", "Preto", "🧹", "Potente e compacto.", 300),
    "https://s.shopee.com.br/1W0mSQYMZp",
  ),
  S(
    P(
      "Aspirador robô",
      "Casa",
      "Branco",
      "🤖",
      "Um ajudante para a casa nova.",
      900,
      "aspirador robo",
    ),
    "https://s.shopee.com.br/1gKCejXjEs",
  ),
  S(
    P("Kit de limpeza", "Casa", "Branco", "🪣", "Vassoura, rodo e pá.", 80, "kit vassoura rodo pa"),
    "https://s.shopee.com.br/1qdcr2X5tv",
  ),
  S(
    P("Varal de chão", "Casa", "Preto", "👚", "Dobrável, inox.", 130, "varal de chao dobravel"),
    "https://s.shopee.com.br/gRfStbXGi",
  ),
  S(
    P("Cesto de roupa", "Casa", "Bambu", "🧺", "Bambu, com tampa.", 90, "cesto de roupa bambu"),
    "https://s.shopee.com.br/2gCjqbT77a",
  ),
  S(
    P(
      "Jogo de almofadas",
      "Sala",
      "Bambu",
      "🧸",
      "Capas com enchimento, kit com 4.",
      130,
      "jogo de almofadas sofa",
    ),
    "https://s.shopee.com.br/8pnNC1TXEp",
  ),
  S(
    P(
      "Jogo de cama",
      "Quarto",
      "Inox",
      "🛏️",
      "Cinza, algodão, casal.",
      290,
      "jogo de cama casal cinza",
    ),
    "https://s.shopee.com.br/9V33zCO9Yz",
  ),
  S(
    P("Edredom casal", "Quarto", "Inox", "🛌", "Cinza, macio.", 280, "edredom casal cinza"),
    "https://s.shopee.com.br/9fMUBVNWE2",
  ),
  S(
    P(
      "Travesseiros",
      "Quarto",
      "Branco",
      "💤",
      "Par, antialérgico.",
      120,
      "travesseiros antialergicos",
    ),
    "https://s.shopee.com.br/9pfuNoMst5",
  ),
  S(
    P("Cobertor", "Quarto", "Inox", "🧶", "Casal, microfibra.", 160, "cobertor casal microfibra"),
    "https://s.shopee.com.br/ql5fGv99M",
  ),
  S(
    P("Tapetes", "Casa", "Branco", "🟫", "Para quarto ou sala.", 150, "tapetes"),
    "https://s.shopee.com.br/2qWA2uSTmd",
  ),
  S(
    P(
      "Toalhas de banho",
      "Banheiro",
      "Inox",
      "🛁",
      "Cinza e preto, 4 peças.",
      190,
      "kit toalhas de banho cinza preto",
    ),
    "https://s.shopee.com.br/BVOs4S9Bc",
  ),
  S(
    P(
      "Tapete de banheiro",
      "Banheiro",
      "Inox",
      "🚿",
      "Antiderrapante.",
      70,
      "tapete banheiro antiderrapante",
    ),
    "https://s.shopee.com.br/1ByflSmWb",
  ),
  S(
    P(
      "Kit de banheiro",
      "Banheiro",
      "Bambu",
      "🧴",
      "Saboneteira, porta-escova e mais.",
      100,
      "kit banheiro bambu",
    ),
    "https://s.shopee.com.br/W8FGgQsVi",
  ),
  S(
    P("Manta de sofá", "Sala", "Inox", "🛋️", "Cinza, macia.", 120, "manta para sofa cinza"),
    "https://s.shopee.com.br/8Kr6b6VRFk",
  ),
  S(
    P(
      "Kit de ferramentas",
      "Casa",
      "Preto",
      "🧰",
      "Maleta com chaves, martelo, alicate e mais.",
      150,
      "kit de ferramentas maleta",
    ),
    "https://s.shopee.com.br/3g5H2RPJ5o",
  ),
  S(
    P(
      "Vaso decorativo",
      "Sala",
      "Branco",
      "🪴",
      "Cerâmica branca.",
      90,
      "vaso decorativo ceramica branco",
    ),
    "https://s.shopee.com.br/8VAWnPUnun",
  ),
  S(
    P(
      "Panela de pressão",
      "Cozinha",
      "Preto",
      "♨️",
      "Tramontina Vancouver Effect, 4,5 L.",
      230,
      "panela de pressao tramontina vancouver effect 4,5l",
    ),
    "https://s.shopee.com.br/3B90RFBb74",
  ),
  S(
    P("Processador de alimentos", "Cozinha", "Preto", "🥕", "Pica, rala e fatia legumes.", 250),
    "https://s.shopee.com.br/30paEwCES3",
  ),
  S(
    P(
      "Conjunto de tigelas",
      "Cozinha",
      "Branco",
      "🥣",
      "Vidro, 5 peças.",
      90,
      "conjunto tigelas vidro",
    ),
    "https://s.shopee.com.br/3VlqprAKRA",
  ),
  {
    ...P(
      "Alexa Echo Dot",
      "Casa",
      "Branco",
      "🔊",
      "Assistente virtual com voz.",
      400,
      "echo dot alexa",
    ),
    ml: "",
    shopee: "",
    magalu: "",
  },
  S(
    P(
      "Porta-temperos",
      "Cozinha",
      "Bambu",
      "🌿",
      "Giratório, tampa de bambu.",
      90,
      "porta temperos bambu",
    ),
    "https://s.shopee.com.br/3LSQdYAxm9",
  ),
  S(
    P(
      "Garrafa térmica",
      "Mesa",
      "Inox",
      "🍵",
      "Inox, 1 litro.",
      120,
      "garrafa termica inox 1 litro",
    ),
    "https://s.shopee.com.br/4LKxpaxVOS",
  ),
  S(
    P("Ventilador de coluna", "Casa", "Preto", "🌀", "Silencioso, 3 velocidades.", 220),
    "https://s.shopee.com.br/3qOhEkOfkr",
  ),
  S(
    P("Mop giratório", "Casa", "Inox", "🧼", "Balde com centrífuga.", 130, "mop giratorio balde"),
    "https://s.shopee.com.br/3LSQdpQZlm",
  ),
  S(
    P(
      "Cortina blackout",
      "Quarto",
      "Inox",
      "🪟",
      "Cinza, bloqueia a luz.",
      160,
      "cortina blackout cinza",
    ),
    "https://s.shopee.com.br/1BNw3uOL9m",
  ),
  S(
    P(
      "Cestos organizadores",
      "Quarto",
      "Preto",
      "🗄️",
      "Para armário, kit com 3.",
      100,
      "cestos organizadores bambu",
    ),
    "https://s.shopee.com.br/114VrbOyUl",
  ),
  S(
    P("Tapete de sala", "Sala", "Branco", "🔲", "Cinza, antiderrapante.", 200, "tapete sala cinza"),
    "https://s.shopee.com.br/80EGCUWhvi",
  ),
  S(
    P(
      "Organizador de pia",
      "Cozinha",
      "Inox",
      "🫧",
      "Para esponja e detergente.",
      60,
      "organizador de pia cozinha",
    ),
    "https://s.shopee.com.br/3qOhET93lG",
  ),
  S(
    P("Fruteira", "Cozinha", "Preto", "🍎", "Metal, de bancada.", 90, "fruteira de mesa preta"),
    "https://s.shopee.com.br/6VPSPPOUyX",
  ),
  S(
    P("Petisqueira", "Mesa", "Bambu", "🥜", "Bambu, com divisórias.", 90, "petisqueira bambu"),
    "https://s.shopee.com.br/4VeO1tws3V",
  ),
  S(
    P(
      "Cabides",
      "Casa",
      "Bambu",
      "👗",
      "De veludo ou bambu, kit com 12 peças.",
      50,
      "kit cabides veludo bambu",
    ),
    "https://s.shopee.com.br/9KjdmtOmtw",
  ),
  S(
    P(
      "Toalhas de rosto",
      "Banheiro",
      "Inox",
      "🧖",
      "Kit cinza e preto.",
      60,
      "kit toalhas de rosto cinza preto",
    ),
    "https://s.shopee.com.br/8fTwziUAZm",
  ),
  S(
    P(
      "Filtro de água",
      "Cozinha",
      "Inox",
      "💧",
      "Purificador de bancada.",
      500,
      "filtro de agua purificador bancada",
    ),
    "https://s.shopee.com.br/60TBoUQOzS",
  ),
  S(
    P(
      "Churrasqueira elétrica",
      "Cozinha",
      "Preto",
      "🍖",
      "De bancada, sem fumaça.",
      250,
      "churrasqueira eletrica",
    ),
    "https://s.shopee.com.br/6Amc0nPleV",
  ),
  S(
    P(
      "Geladeira",
      "Cozinha",
      "Inox",
      "🧊",
      "Frost free, duplex.",
      3500,
      "geladeira frost free inox",
    ),
    "https://s.shopee.com.br/5fqLPsRffQ",
  ),
  S(
    P("Cooktop", "Cozinha", "Preto", "🔥", "5 bocas, a gás.", 400, "cooktop 5 bocas"),
    "https://s.shopee.com.br/5q9lcBR2KT",
  ),
  S(
    P("Coifa", "Cozinha", "Inox", "💨", "De parede, 60 cm.", 650, "coifa de parede inox"),
    "https://s.shopee.com.br/4B1XdAAaDY",
  ),
  S(
    P(
      "Armário de cozinha",
      "Cozinha",
      "Branco",
      "🚪",
      "Aéreo ou balcão.",
      900,
      "armario de cozinha",
    ),
    "https://s.shopee.com.br/40i7QrBDYX",
  ),
  S(
    P("Mesa de jantar", "Mesa", "Bambu", "🪑", "Com cadeiras.", 500, "mesa de jantar 4 cadeiras"),
    "https://s.shopee.com.br/40i7Qyym4Q",
  ),
  S(
    P("Smart TV", "Sala", "Preto", "📺", "Tela 4K.", 2300, "smart tv"),
    "https://s.shopee.com.br/8Kr6b7vmFP",
  ),
  S(
    P("Rack para TV", "Sala", "Bambu", "🎞️", "Com painel.", 600, "rack para tv painel"),
    "https://s.shopee.com.br/8pnNC2tsEW",
  ),
  S(
    P("Sofá", "Sala", "Inox", "🛋️", "3 lugares, cinza.", 600, "sofa 3 lugares cinza"),
    "https://s.shopee.com.br/8fTwzjuVZV",
  ),
  S(
    P("Mesa de escritório", "Escritório", "Bambu", "📚", "Com gavetas.", 200, "mesa de escritorio"),
    "https://s.shopee.com.br/9AQDaesbYc",
  ),
  S(
    P(
      "Impressora multifuncional",
      "Escritório",
      "Preto",
      "🖨️",
      "Wi-Fi, com scanner.",
      600,
      "impressora multifuncional wifi",
    ),
    "https://s.shopee.com.br/906nOLtEtb",
  ),
  S(
    P(
      "Luminária de mesa",
      "Escritório",
      "Preto",
      "💡",
      "LED, flexível.",
      100,
      "luminaria de mesa led",
    ),
    "https://s.shopee.com.br/6q2IoOVXOX",
  ),
  P("Espelho", "Casa", "Inox", "🪞", "Decorativo, com moldura.", 150, "espelho decorativo"),
  P("Manteigueira", "Mesa", "Branco", "🧈", "Vidro, com tampa.", 40, "manteigueira vidro tampa"),
  P(
    "Kit de sobremesas",
    "Mesa",
    "Branco",
    "🍨",
    "Taças e colheres, 6 peças.",
    90,
    "kit sobremesa tacas",
  ),
  {
    nome: "Contribuição livre",
    cat: "Pix",
    cor: "Branco",
    emoji: "💝",
    desc: "Prefere ajudar com qualquer valor? Use o Pix.",
    preco: 0,
    ml: "",
    shopee: "",
    amazon: "",
  },
];

export const cores = ["Branco", "Preto", "Inox", "Bambu"];
export const statusPresentes = {
  disponivel: "Disponível",
  reservado: "Reservado",
  recebido: "Recebido",
};
export function catalogoComStatus() {
  const recebidos = new Set(globalThis.PRESENTEADOS ?? []);
  return originais.map((item) => ({
    ...item,
    id: "original-" + slug(item.nome),
    fotoOriginal: item.nome,
    imagem: "",
    ilimitado: item.cat === "Pix",
    status: recebidos.has(item.nome) ? "recebido" : "disponivel",
  }));
}
// A publicação do Firestore prevalece pelo ID, sem refazer IDs após uma edição.
export function listaPresentes(snapshot) {
  const itens = new Map(catalogoComStatus().map((item) => [item.id, item]));
  for (const entry of snapshot?.docs ?? []) {
    const data = entry.data();
    itens.set(entry.id, {
      ...data,
      id: entry.id,
      publicado: true,
      fotoOriginal: data.fotoOriginal || itens.get(entry.id)?.fotoOriginal || "",
    });
  }
  return [...itens.values()].filter(({ status }) => status !== "arquivado");
}
export function precoPresente(value) {
  return value
    ? value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
    : "Valor livre";
}
