export interface Question {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  category: "cultura_digital" | "saude_digital";
  timeLimit: number;
  points: number;
  funFact?: string;
  image?: string;
}

export const questions: Question[] = [
  {
    id: 1,
    question: "O que é 'letramento digital'?",
    options: [
      "Saber digitar rápido no teclado",
      "Ter muitos seguidores nas redes sociais",
      "Capacidade de usar tecnologias digitais de forma crítica e consciente",
      "Saber programar em várias linguagens"
    ],
    correctIndex: 2,
    category: "cultura_digital",
    timeLimit: 40,
    points: 1000,
    funFact: "O letramento digital vai além do uso técnico — envolve pensamento crítico sobre informações online!",
    image: "https://images.pexels.com/photos/10638075/pexels-photo-10638075.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
  },
  {
    id: 2,
    question: "Qual é a principal característica das 'fake news'?",
    options: [
      "Contêm informações falsas ou distorcidas apresentadas como verdadeiras",
      "São sempre escritas em letras maiúsculas",
      "São publicadas apenas em redes sociais",
      "São criadas apenas por inteligência artificial"
    ],
    correctIndex: 0,
    category: "cultura_digital",
    timeLimit: 40,
    points: 1000,
    funFact: "Estudos mostram que fake news se espalham 6x mais rápido que notícias verdadeiras no Twitter!",
    image: "https://images.pexels.com/photos/3989901/pexels-photo-3989901.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
  },
  {
    id: 3,
    question: "O que significa 'pegada digital'?",
    options: [
      "A marca do dedo na tela do celular",
      "Um tipo de vírus de computador",
      "A velocidade da sua internet",
      "O rastro de dados e informações que deixamos ao usar a internet"
    ],
    correctIndex: 3,
    category: "cultura_digital",
    timeLimit: 40,
    points: 1000,
    funFact: "Sua pegada digital pode incluir curtidas, comentários, compras online e até seu histórico de navegação!",
    image: "https://images.pexels.com/photos/60504/security-protection-anti-virus-software-60504.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
  },
  {
    id: 4,
    question: "O que é 'cyberbullying'?",
    options: [
      "Uma rede social para adolescentes",
      "Intimidação e assédio praticados através de meios digitais",
      "Um jogo online multiplayer",
      "Um tipo de antivírus"
    ],
    correctIndex: 1,
    category: "cultura_digital",
    timeLimit: 40,
    points: 1000,
    funFact: "No Brasil, o cyberbullying é crime previsto no Código Penal, com penas que podem chegar a 4 anos de reclusão.",
    image: "https://images.pexels.com/photos/6147155/pexels-photo-6147155.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
  },
  {
    id: 5,
    question: "Qual a melhor prática para criar uma senha segura?",
    options: [
      "Usar sua data de nascimento",
      "Usar o nome do seu pet",
      "Usar a mesma senha em todos os sites",
      "Combinar letras maiúsculas, minúsculas, números e símbolos"
    ],
    correctIndex: 3,
    category: "cultura_digital",
    timeLimit: 40,
    points: 1000,
    funFact: "A senha '123456' ainda é a mais usada no mundo — e leva menos de 1 segundo para ser hackeada!",
    image: "https://images.pexels.com/photos/60504/security-protection-anti-virus-software-60504.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
  },
  {
    id: 6,
    question: "O que é 'phishing'?",
    options: [
      "Um aplicativo de pesca virtual",
      "Um tipo de rede social",
      "Tentativa de roubar dados pessoais através de mensagens fraudulentas",
      "Um método de backup de dados"
    ],
    correctIndex: 2,
    category: "cultura_digital",
    timeLimit: 40,
    points: 1000,
    funFact: "O termo 'phishing' vem de 'fishing' (pescaria) — os golpistas 'pescam' suas informações!",
    image: "https://images.pexels.com/photos/6964369/pexels-photo-6964369.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
  },
  {
    id: 7,
    question: "O que a LGPD (Lei Geral de Proteção de Dados) protege?",
    options: [
      "Os dados pessoais dos cidadãos brasileiros",
      "Os direitos autorais de músicas",
      "As patentes de software",
      "Os servidores de internet do governo"
    ],
    correctIndex: 0,
    category: "cultura_digital",
    timeLimit: 40,
    points: 1000,
    funFact: "A LGPD entrou em vigor em 2020 e se inspirou na GDPR europeia!",
    image: "https://images.pexels.com/photos/4489171/pexels-photo-4489171.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
  },
  {
    id: 8,
    question: "O que são 'bolhas informacionais' (filter bubbles)?",
    options: [
      "Proteções contra vírus na internet",
      "Grupos fechados no WhatsApp",
      "Erros de conexão na internet",
      "Quando algoritmos mostram apenas conteúdos que reforçam nossas crenças"
    ],
    correctIndex: 3,
    category: "cultura_digital",
    timeLimit: 40,
    points: 1000,
    funFact: "As bolhas informacionais foram popularizadas por Eli Pariser em seu livro de 2011!",
    image: "https://images.pexels.com/photos/9822748/pexels-photo-9822748.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
  },
  {
    id: 9,
    question: "O que é 'cidadania digital'?",
    options: [
      "Ter um perfil verificado nas redes sociais",
      "Ter acesso à internet de alta velocidade",
      "O uso responsável e ético da tecnologia e da internet",
      "Ser influenciador digital"
    ],
    correctIndex: 2,
    category: "cultura_digital",
    timeLimit: 40,
    points: 1000,
    funFact: "A cidadania digital inclui 9 elementos: acesso, comércio, comunicação, letramento, etiqueta, leis, direitos, saúde e segurança!",
    image: "https://images.pexels.com/photos/8015694/pexels-photo-8015694.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
  },
  {
    id: 10,
    question: "O que é 'inclusão digital'?",
    options: [
      "Digitalizar documentos físicos",
      "Garantir que todos tenham acesso e habilidade para usar tecnologias",
      "Incluir fotos digitais em documentos",
      "Usar apenas dispositivos digitais no trabalho"
    ],
    correctIndex: 1,
    category: "cultura_digital",
    timeLimit: 40,
    points: 1000,
    funFact: "Cerca de 33 milhões de brasileiros ainda não têm acesso à internet!",
    image: "https://images.pexels.com/photos/6248943/pexels-photo-6248943.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
  },
  {
    id: 11,
    question: "O que é 'nomofobia'?",
    options: [
      "Medo de números",
      "Fobia de compras online",
      "Medo de novas tecnologias",
      "Medo ou ansiedade de ficar sem o celular"
    ],
    correctIndex: 3,
    category: "saude_digital",
    timeLimit: 40,
    points: 1000,
    funFact: "O termo vem de 'NO MObile PHOne phoBIA' — 53% das pessoas com smartphone sofrem disso!",
    image: "https://images.pexels.com/photos/8088488/pexels-photo-8088488.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
  },
  {
    id: 12,
    question: "Qual o tempo máximo de tela recomendado para crianças de 2 a 5 anos pela OMS?",
    options: [
      "4 horas por dia",
      "Sem limite",
      "1 hora por dia",
      "30 minutos por semana"
    ],
    correctIndex: 2,
    category: "saude_digital",
    timeLimit: 40,
    points: 1000,
    funFact: "A OMS recomenda ZERO tempo de tela para crianças menores de 1 ano!",
    image: "https://images.pexels.com/photos/7548729/pexels-photo-7548729.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
  },
  {
    id: 13,
    question: "O que é a 'síndrome da visão de computador'?",
    options: [
      "Conjunto de problemas oculares causados pelo uso prolongado de telas",
      "Ver tudo em pixels",
      "Conseguir ler textos muito pequenos",
      "Enxergar cores diferentes na tela"
    ],
    correctIndex: 0,
    category: "saude_digital",
    timeLimit: 40,
    points: 1000,
    funFact: "A regra 20-20-20 ajuda: a cada 20 min, olhe para algo a 20 pés (6m) por 20 segundos!",
    image: "https://images.pexels.com/photos/6345335/pexels-photo-6345335.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
  },
  {
    id: 14,
    question: "Como a luz azul das telas pode afetar o sono?",
    options: [
      "Não afeta de forma alguma",
      "Suprime a produção de melatonina, prejudicando o sono",
      "Faz dormir mais rápido",
      "Melhora a qualidade do sono"
    ],
    correctIndex: 1,
    category: "saude_digital",
    timeLimit: 40,
    points: 1000,
    funFact: "Recomenda-se evitar telas pelo menos 1 hora antes de dormir para melhorar a qualidade do sono!",
    image: "https://images.pexels.com/photos/8037025/pexels-photo-8037025.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
  },
  {
    id: 15,
    question: "O que é 'FOMO' (Fear Of Missing Out)?",
    options: [
      "Um novo aplicativo de fotos",
      "Uma técnica de meditação digital",
      "Um tipo de formato de arquivo",
      "Medo de perder alguma novidade ou evento nas redes sociais"
    ],
    correctIndex: 3,
    category: "saude_digital",
    timeLimit: 40,
    points: 1000,
    funFact: "O FOMO está ligado ao aumento de ansiedade e depressão, especialmente entre jovens de 18 a 33 anos!",
    image: "https://images.pexels.com/photos/5965649/pexels-photo-5965649.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
  },
  {
    id: 16,
    question: "O que é 'detox digital'?",
    options: [
      "Período voluntário sem uso de dispositivos eletrônicos",
      "Limpar o cache do celular",
      "Desinstalar todos os aplicativos",
      "Formatar o computador"
    ],
    correctIndex: 0,
    category: "saude_digital",
    timeLimit: 40,
    points: 1000,
    funFact: "Estudos mostram que 1 semana de detox digital pode reduzir significativamente ansiedade e depressão!",
    image: "https://images.pexels.com/photos/14896259/pexels-photo-14896259.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
  },
  {
    id: 17,
    question: "Qual problema de saúde está associado ao uso excessivo do celular com má postura?",
    options: [
      "Dor de dente",
      "Febre",
      "'Text neck' — dor cervical por olhar para baixo constantemente",
      "Problemas cardíacos"
    ],
    correctIndex: 2,
    category: "saude_digital",
    timeLimit: 40,
    points: 1000,
    funFact: "Inclinar a cabeça 60° para ver o celular coloca ~27kg de pressão na coluna cervical!",
    image: "https://images.pexels.com/photos/4378782/pexels-photo-4378782.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
  },
  {
    id: 18,
    question: "O que é 'telemedicina'?",
    options: [
      "Vender remédios pela internet",
      "Estudar medicina online",
      "Assistir séries médicas na TV",
      "Atendimento médico realizado à distância por meios digitais"
    ],
    correctIndex: 3,
    category: "saude_digital",
    timeLimit: 40,
    points: 1000,
    funFact: "No Brasil, a telemedicina foi regulamentada definitivamente em 2022 e cresceu 400% desde a pandemia!",
    image: "https://images.pexels.com/photos/8376207/pexels-photo-8376207.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
  },
  {
    id: 19,
    question: "O que é 'doomscrolling'?",
    options: [
      "Jogar jogos de terror no celular",
      "O hábito compulsivo de rolar feeds consumindo notícias negativas",
      "Deletar publicações antigas",
      "Navegar pela dark web"
    ],
    correctIndex: 1,
    category: "saude_digital",
    timeLimit: 40,
    points: 1000,
    funFact: "O doomscrolling aumentou 50% durante a pandemia de COVID-19 e está ligado a sintomas de PTSD!",
    image: "https://images.pexels.com/photos/36229753/pexels-photo-36229753.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
  },
  {
    id: 20,
    question: "Qual é uma boa prática de 'bem-estar digital'?",
    options: [
      "Ficar conectado 24 horas por dia",
      "Definir limites de tempo de uso e fazer pausas regulares",
      "Seguir o máximo de pessoas possível nas redes",
      "Manter todas as notificações ativadas"
    ],
    correctIndex: 1,
    category: "saude_digital",
    timeLimit: 40,
    points: 1000,
    funFact: "O Google e Apple já incluem ferramentas de 'bem-estar digital' nos seus sistemas operacionais!",
    image: "https://images.pexels.com/photos/7394870/pexels-photo-7394870.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
  }
];