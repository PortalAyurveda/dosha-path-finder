import type { CourseData } from "./courseTypes";

const FOTOS_BASE = "https://api.portalayurveda.com/storage/v1/object/public/portal_images/";

export interface AlimentacaoFotos {
  hero: string[];
  solucao: string[];
  receitas: { src: string; nome: string }[];
  publico: string[];
}

export const alimentacaoData: CourseData & { fotos: AlimentacaoFotos } = {
  meta: {
    slug: "alimentacao",
    title: "Curso de Alimentação Ayurveda | Portal Ayurveda",
    description:
      "Aprenda a lógica da Alimentação Ayurveda em mais de 60 aulas. Sistema completo com Tutor de IA, receitas e certificado de 40h.",
  },
  branding: {
    logo: "https://api.portalayurveda.com/storage/v1/object/public/portal_images/logo-alimentacao-extenso.svg",
    primaryColor: "#CFEDC2",
    darkColor: "#A6D98F",
    lightColor: "#CFEDC2",
    accentColor: "#A6D98F",
    warmBg: "#FAF9F6",
  },
  hero: {
    headline: "Não siga uma dieta.\nSiga um caminho.",
    subheadline: "",
    description:
      "Aprenda a lógica da Alimentação Ayurveda e nunca mais dependa de cardápio pronto para cuidar da sua saúde.",
    priceOld: "R$ 697",
    priceNew: "R$ 299",
    installments: "em até 5x sem juros de R$ 59,80",
    accessYears: "2 anos de acesso",
    ctaText: "QUERO O CAMINHO CERTEIRO",
  },
  problem: {
    title: "Você não está com a dieta errada.\nVocê está no caminho errado.",
    intro:
      "Você leu livros. Seguiu nutricionistas. Testou dietas. Comprou suplemento. Trocou glúten por tapioca e açúcar por mel.\n\nE ainda assim…",
    bullets: [
      "Acorda com o intestino preso, todo dia",
      "Sente aquele cansaço que nem café resolve",
      "Fica inchada depois de comer \"certo\"",
      "Sente azia, queimação ou inflamação que não passa",
      "A ansiedade sobe à noite, sem motivo aparente",
      "Dorme mal e acorda pesada",
    ],
    closing:
      "O problema é que ninguém te ensinou as regras do jogo.",
    examples: [
      "Salada crua à noite pode piorar sua ansiedade, e você não sabia.",
      "Iogurte com granola pode te deixar constipada, e você achava que era saudável.",
      "Aquela dieta anti-inflamatória da internet te fez inchar porque ignorou o seu Dosha.",
    ],
    finalNote: "Isso não é coincidência. É fisiologia. E ela tem lógica.",
  },
  opportunity: {
    title:
      "Esse conhecimento existe há 5.000 anos.\nPouquíssimas pessoas no Brasil chegaram até aqui.",
    paragraphs: [
      "O Ayurveda é a ciência médica mais antiga do mundo. Chegou ao Brasil há pouco tempo, ainda mal traduzida, espalhada em fragmentos pela internet.",
      "A maioria das pessoas vai demorar anos para encontrar isso organizado, em português, com método claro, suporte de IA treinada com 15 anos de conteúdo, e por menos de R$ 300.",
    ],
    highlight: "A maioria das pessoas vai continuar errando porque nunca vai encontrar isso organizado assim. Você encontrou agora.",
    closing: "",
  },
  solution: {
    title: "Depois desse curso, você não chuta mais.",
    description:
      "Você vai olhar para qualquer alimento e saber o que ele fará no seu corpo. Vai entender por que uma combinação pesa e outra ajuda. Vai montar o prato da sua família com precisão, não com esperança.\n\nIsso é o que chamamos de Sistema de Decisão. Não é cardápio. É autonomia real.",
    benefits: [
      {
        iconName: "BookOpen",
        title: "A Base (O Curso Completo)",
        text: "Você vai entender a lógica. Por que fruta com leite pesa tanto? Por que salada crua à noite agita? Você aprende a ler seu corpo como um mapa.",
      },
      {
        iconName: "Bot",
        title: "A Aplicação (IA 24h)",
        text: "Tutor de IA treinado com 15 anos de conteúdo. Testado por 800 alunos em 17.000 mensagens. É como ter o professor no seu bolso.",
      },
      {
        iconName: "Target",
        title: "Autonomia Real",
        text: "Você nunca mais trava na hora de decidir o que comer. Sistema próprio, decisões precisas, resultados consistentes.",
      },
    ],
  },
  modules: {
    title: "O que você vai dominar",
    modules: [
      {
        number: 1,
        title: "Seu Código Único (Dosha)",
        description:
          "Por que a dieta que funcionou para sua amiga te fez passar mal? Porque ela é ela e você é você. Você vai aprender a ler seu próprio corpo como um mapa: Vata, Pitta, Kapha, Gunas e as fases da vida que mudam tudo.",
      },
      {
        number: 2,
        title: "A Mecânica da Digestão",
        description:
          "Agni é seu fogo digestivo. Ama são as toxinas que se acumulam quando ele apaga. Você vai entender por que estufa, por que tem gases, por que sente peso após comer, e como cuidar disso pela raiz, na cozinha.",
      },
      {
        number: 3,
        title: "A Química dos Sabores e os Antídotos",
        description:
          "Aqui mora um dos maiores segredos do Ayurveda: os antídotos. Nenhum alimento é proibido para sempre. Existe uma combinação de especiarias que \"corrige\" um alimento que teoricamente faria mal ao seu Dosha. Você aprende a usar isso no dia a dia.",
      },
      {
        number: 4,
        title: "Combinações Incompatíveis: o que ninguém te contou",
        description:
          "Fruta com leite. Mel aquecido. Peixe com laticínio. Existem combinações que o Ayurveda considera incompatíveis, mesmo quando são \"naturais\" ou \"orgânicas\". Você vai aprender a lógica por trás de cada uma.",
      },
      {
        number: 5,
        title: "Cozinha Terapêutica (Mão na Massa)",
        description:
          "Aulas filmadas na cozinha. Receitas Anti-Vata, Anti-Pitta, Anti-Kapha e Anti-Ama. Ghee, Kitchari, Masalas, Lassi, Chapati. Você vai à cozinha com lógica, e o resultado é diferente.",
      },
      {
        number: 6,
        title: "Acervo de Mentorias (+ de 60 aulas ao vivo gravadas)",
        description:
          "As melhores aulas ao vivo do Portal Ayurveda: rotinas sazonais, doenças virais, saúde da mulher, perda de peso, longevidade, estudos de caso reais, tira-dúvidas aprofundados. Um segundo curso dentro do curso.",
      },
    ],
  },
  bonus: {
    title: "Tudo que está incluído",
    included: [
      "Curso Completo de Alimentação com 2 anos de acesso",
      "Tutor de IA pessoal: ajuda a montar o seu prato e tira dúvidas 24h",
      "Certificado de Curso Livre com 40 horas de aula",
      "Material com receitas pronto para impressão",
      "Aulas completas para iniciantes: nunca ouviu falar de Ayurveda? Perfeito.",
      "Aulas profundas para especialistas: nutricionistas e médicos usam como especialização",
      "+ de 60 aulas ao vivo gravadas no Acervo de Mentorias",
    ],
    bonuses: [
      {
        iconName: "Clock",
        title: "Curso de Rotinas Diárias do Ayurveda",
        description:
          "Aprenda o relógio dos Doshas: os melhores horários, exercícios, meditações e respirações para cada fase do seu dia.",
      },
      {
        iconName: "Brain",
        title: "Mindful Eating com Dr. Ricardo Balsimeli",
        description: "Alimentação além da dieta. Consciência em cada refeição.",
      },
      {
        iconName: "Users",
        title: "Comunidade ativa no WhatsApp",
        description: "Alunos trocando receitas, resultados e dúvidas. Edson está lá.",
      },
    ],
  },
  pricing: {
    priceOld: "R$ 697",
    priceNew: "R$ 299,00",
    installments: "em até 5x sem juros de R$ 59,80",
    highlight: "Menos de R$ 13 por mês para parar de chutar o que comer.",
    context: "2 anos de acesso · Tutor de IA incluso · Certificado de 40h · Garantia de 7 dias",
    ctaText: "QUERO ENTRAR AGORA",
    guarantee:
      "Garantia de 7 dias: Você entra, acessa tudo, assiste as aulas, usa o Tutor, imprime o certificado. Se em 7 dias não for o que esperava, devolvemos 100% do valor. Sem burocracia. Sem pergunta.",
  },
  testimonials: [
    {
      highlight: "A constipação de anos sumiu.",
      quote:
        "Eu achava que era normal ir ao banheiro 2x na semana. Com as receitas Anti-Vata e a lógica das combinações, meu intestino funciona todo dia. A IA me ajudou a ajustar o jantar e foi tiro e queda.",
      name: "Marlene G.",
    },
    {
      highlight: "Vivia à base de omeprazol. Em 20 dias, a azia sumiu.",
      quote:
        "Fernanda descobriu que o estresse não era do trabalho — era excesso de calor no corpo (Pitta). Aprendeu a \"esfriar\" o sistema com os alimentos certos. A pele limpou. O sono voltou. O omeprazol ficou na gaveta.",
      name: "Fernanda L.",
    },
    {
      highlight: "As crises de enxaqueca desde que nasci — o Einstein nunca resolveu.",
      quote:
        "Filipe passou a vida internado por crises de enxaqueca. Hospitais, medicamentos, tratamentos sem resultado. Por forças do destino, conheceu a medicina ayurvédica e o método do Edson.",
      name: "Filipe C.",
    },
    {
      highlight: "Eu me sentia muito irritada. Qualquer barulho me assustava. Estava patológico.",
      quote:
        "Adriana tinha horror à medicina convencional. O sistema nervoso estava no limite. Encontrou no Ayurveda o entendimento que a medicina convencional não deu: a lógica por trás do que o corpo grita.",
      name: "Adriana F., atriz",
    },
    {
      highlight: "Dores articulares e artrite — eu mal caminhava.",
      quote:
        "Tenho 68 anos. Aprendi a usar as especiarias certas para tirar o frio dos ossos. Hoje faço minhas caminhadas sem dor. O curso me devolveu a autonomia.",
      name: "Roberta B.",
    },
    {
      highlight: "Aprendi a observar as necessidades de cada filho.",
      quote:
        "Graziela, artista plástica, fez o curso e ficou apaixonada — não só pelas receitas, mas pelo conhecimento de ler o Dosha de cada pessoa ao redor. Hoje aplica na família inteira.",
      name: "Graziela P.",
    },
  ],
  audience: {
    title: "Para quem é esse curso?",
    audiences: [
      {
        iconName: "Sprout",
        title: "Para a iniciante absoluta",
        description: "Nunca ouviu falar de Ayurveda e quer resultado real, não teoria.",
      },
      {
        iconName: "Puzzle",
        title: "Para quem \"já sabe um pouco\"",
        description:
          "Conhece os doshas, já leu algo, mas o conhecimento está solto. Precisa de lógica para conectar os pontos.",
      },
      {
        iconName: "Stethoscope",
        title: "Para nutricionistas e médicos",
        description:
          "Especialização prática. Certificado de 40 horas. Mais de 6.000 alunos formados, muitos profissionais de saúde entre eles.",
      },
      {
        iconName: "Heart",
        title: "Para quem cuida da família",
        description:
          "Mães, cuidadores, quem decide o que entra na mesa de casa e quer fazer isso com precisão.",
      },
    ],
  },
  professor: {
    name: "Edson Osorio",
    photo:
      "https://api.portalayurveda.com/storage/v1/object/public/portal_images/b8f47f-5f003e6165b44645b7163ec3dd646d32mv2-1.jpg",
    bio: [
      "Terapeuta e professor há 15 anos. Mais de 6.000 alunos formados.",
      "Fui diagnosticado com TDAH cedo e recusei aceitar que viveria à base de remédios. Pesava 54kg com 1,74m. Comia salada, fazia jejum espiritual, tomava chá, e achava que estava fazendo certo. Estava destruindo meu sistema nervoso.",
      "O Ayurveda mudou minha vida em 2009 a partir de um teste de Dosha que fiz numa folha de caderno copiada da internet. Desde então, dediquei 15 anos a organizar esse conhecimento em um método que qualquer brasileiro consiga aplicar.",
      "Eu não gosto de truques. Entrego tudo que você precisa e ilumino o caminho. A conquista é certa, basta você trilhar.",
    ],
  },
  finalCta: {
    headline:
      "Você pode esperar mais um mês, testar mais uma dieta... Ou pode entrar agora no caminho feito para o seu corpo.",
    subheadline: "",
    priceOld: "R$ 697",
    priceNew: "R$ 299",
    installments: "em até 5x sem juros de R$ 59,80",
    highlight: "2 anos de acesso",
    ctaText: "QUERO TRILHAR O CAMINHO CERTEIRO",
    quote: "Ayurveda é para todo mundo.\nE todo mundo merece conhecer Ayurveda.",
    quoteAuthor: "Edson Osorio",
  },
  footer: {
    tagline: "Ayurveda é para todo mundo.\nE todo mundo merece conhecer Ayurveda.",
    phone: "(11) 99807-6111",
    email: "contato@portalayurveda.com",
    instagram: "@edson_ayurveda",
  },
  fotos: {
    hero: [
      FOTOS_BASE + "receita-kitchari-ayurvedico.webp",
      FOTOS_BASE + "receita-chai-leite-especiado.webp",
      FOTOS_BASE + "receita-sopa-de-abobora-com-coentro-e-erva-doce.webp",
    ],
    solucao: [
      FOTOS_BASE + "receita-arroz-basmati-refogado-com-curcuma-e-ghee.webp",
      FOTOS_BASE + "receita-dal-antivata-de-lentilha-com-abobrinha-e-cenoura.webp",
      FOTOS_BASE + "receita-legumes-salteados-com-quinoa-e-especiarias-quentes.webp",
    ],
    receitas: [
      { src: FOTOS_BASE + "receita-kitchari-anti-pitta-com-abobora-e-coentro.webp", nome: "Kitchari Anti-Pitta com Abóbora e Coentro" },
      { src: FOTOS_BASE + "receita-ghee-perfeito.webp", nome: "Ghee Perfeito" },
      { src: FOTOS_BASE + "receita-chutney-de-manga-com-gengibre.webp", nome: "Chutney de Manga com Gengibre" },
      { src: FOTOS_BASE + "receita-inhame-cozido-com-ghee-e-cebolinha.webp", nome: "Inhame Cozido com Ghee e Cebolinha" },
      { src: FOTOS_BASE + "receita-lassi-digestivo.webp", nome: "Lassi Digestivo" },
      { src: FOTOS_BASE + "receita-compota-de-pera-e-maca-com-erva-doce.webp", nome: "Compota de Pera e Maçã com Erva-Doce" },
    ],
    publico: [
      FOTOS_BASE + "receita-leite-de-camomila.webp",
      FOTOS_BASE + "receita-couscous-marroquino-com-frutas-ghee-e-massala-doce.webp",
      FOTOS_BASE + "receita-grao-de-bico-cozido-com-leite-de-coco.webp",
      FOTOS_BASE + "receita-arroz-doce-morno-com-ghee-e-canela.webp",
    ],
  },
  checkoutUrl: "",
};

const ILUSTRACOES = FOTOS_BASE + "landing-alimentacao/ilustracoes/";
const VIDEOS = FOTOS_BASE + "landing-alimentacao/";

/** Conteúdo visual novo da página (ilustrações, aulas rápidas, doshas e chat do Tutor), exatamente como no mockup. */
export const alimentacaoVisual = {
  ilustracao: (nome: string) => `${ILUSTRACOES}${nome}.png`,
  iconeTutor: ILUSTRACOES + "logo-icone-alimentacao.png",
  pilares: ["pillar-base", "pillar-tutor", "pillar-autonomia"],
  modulos: ["mod-dosha", "mod-digestao", "mod-sabores", "mod-combinacoes", "mod-cozinha", "mod-mentorias"],
  bonus: ["bonus-rotinas", "bonus-mindful", "bonus-comunidade"],
  publico: ["pub-iniciante", "pub-sabe", "pub-saude", "pub-familia"],
  seloGarantia: ILUSTRACOES + "selo-certificado.png",
  aulas: {
    saudavel: { titulo: "Aula rápida: a síndrome do saudável", video: VIDEOS + "aula-rapida-1-saudavel.mp4", capa: VIDEOS + "aula-rapida-1-saudavel.webp", evento: "aula_rapida_1" },
    cafe: { titulo: "Aula rápida: café em jejum", video: VIDEOS + "aula-rapida-2-cafe.mp4", capa: VIDEOS + "aula-rapida-2-cafe.webp", evento: "aula_rapida_2" },
    vovo: { titulo: "Aula rápida: a receita da vovó", video: VIDEOS + "aula-rapida-3-vovo.mp4", capa: VIDEOS + "aula-rapida-3-vovo.webp", evento: "aula_rapida_3" },
  },
  rotulos: {
    oportunidade: "Por que agora",
    solucao: "Sistema de Decisão",
    doshas: "Cada corpo é um corpo",
    receitas: "Material com receitas pronto para impressão",
    investimento: "Investimento",
    bonus: "Bônus exclusivos",
    professor: "Conheça seu professor",
  },
  modulosSub: "Seis módulos que formam um só método.",
  doshas: {
    titulo: "O que serve para um Dosha pode pesar para outro.",
    sub: "Um retrato rápido de Vata, Pitta e Kapha. No curso você descobre o seu e aprende a ajustar o prato.",
    itens: [
      { nome: "Vata", elementos: "Ar e éter", img: "dosha-vata", ajuda: "Alimentos quentes, cozidos e úmidos, com ghee e especiarias suaves. Horários regulares para comer.", erra: "Salada crua, jejum, comer correndo e excesso de café." },
      { nome: "Pitta", elementos: "Fogo e água", img: "dosha-pitta", ajuda: "Alimentos refrescantes e sabores doces, amargos e adstringentes, como abóbora, coentro e erva-doce.", erra: "Pimenta, frituras, excesso de café e pular refeições." },
      { nome: "Kapha", elementos: "Terra e água", img: "dosha-kapha", ajuda: "Alimentos leves, quentes e picantes, com gengibre e pimenta-do-reino.", erra: "Laticínios pesados, doces em excesso e comer sem fome." },
    ],
  },
  tutor: {
    nome: "Tutor de Alimentação",
    status: "Tira-dúvidas 24h",
    campo: "Pergunte ao Tutor…",
    nota: "Montada a partir de conversas reais com o Tutor, resumidas.",
    roteiro: [
      { quem: "u", html: "Exagerei no pão de queijo no jantar e agora, na hora de dormir, estou com refluxo. O que eu faço?", hora: "22:41" },
      { quem: "t", html: "<p>Foi uma digestão pesada e ácida ao mesmo tempo. O queijo é denso e, à noite, a comida tende a subir em vez de descer.</p><p>Agora não deite reto: fique com o tronco elevado e tome um <strong>chá morno de erva-doce</strong> em pequenos goles. Você está estufada também?</p>", hora: "22:41" },
      { quem: "u", html: "Sim, estufada e com gases.", hora: "22:43" },
      { quem: "t", html: "<p>Então tem comida parada fermentando. Não coma mais nada hoje e, se vier arroto ou gás, não segure: é o corpo tirando o que ficou preso.</p><p>Amanhã, a primeira refeição tem que ser <strong>simples e quente</strong>, sem queijo e sem café.</p>", hora: "22:43" },
      { quem: "u", html: "E de manhã, como o quê? Meu Vata é agravado. Em casa tenho aveia, banana-prata, manga e tâmara.", hora: "22:46" },
      { quem: "t", html: "<p>Com o que você tem aí, eu faria um <strong>mingau de aveia com meia banana-prata amassada</strong> e um pedacinho de tâmara para adoçar. Ele aquece, desce fácil e segura o Vata.</p><p>A manga fica para outro dia, porque com a digestão sensível ela solta o intestino. Separei a receita para você:</p>", hora: "22:46",
        cartao: { titulo: "Mingau Antivata Cremoso", imagem: FOTOS_BASE + "receita-mingau-antivata-cremoso.webp", link: "/receita/mingau-antivata-cremoso" } },
      { quem: "u", html: "Perfeito, amanhã de manhã eu faço!", hora: "22:47" },
    ] as { quem: "u" | "t"; html: string; hora: string; cartao?: { titulo: string; imagem: string; link: string } }[],
  },
};
