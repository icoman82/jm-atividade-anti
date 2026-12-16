/**
 * ============================================================================
 * JM Atividade Física — FONTE ÚNICA DE CONTEÚDO EDITÁVEL
 * Edite textos, telefone de WhatsApp, CREF, disciplinas, alunos e horários aqui.
 * ============================================================================
 */

export const SITE_DATA = {
  brand: {
    name: "JM Atividade Física",
    shortMark: "JM",
    trainerName: "Juca Moreno",
    cref: "CREF 000000-G/SP (editável)",
    instagramUrl: "https://www.instagram.com/jmatividadefisica/",
    instagramHandle: "@jmatividadefisica",
    whatsappNumber: "5511999999999",
    city: "Atendimento Majoritariamente Presencial",
    tagline: "Especialista em Musculação e Condicionamento Físico",
  },

  assets: {
    sculpture: "./assets/discobolus-sculpture.webp",
    anatomy: "./assets/discobolus-anatomy.webp",
    sculptureVideo: "./assets/discobolus-sculpture.mp4",
    anatomyVideo: "./assets/discobolus-anatomy.mp4",
  },

  identities: {
    a: {
      id: "a",
      code: "A Anatomia",
      name: "Anatomia",
      badge: "Branco Galeria · Traço Clínico",
      summary:
        "Branco puro de galeria, tipografia monumental de alto contraste, lente escura com 36 marcações radiais e acento vermelho clínico (#D63B2C).",
      typography: "Grotesca Monumental (800) + Mono Técnica",
      swatches: [
        { label: "Galeria", hex: "#FFFFFF" },
        { label: "Concreto", hex: "#F6F5F2" },
        { label: "Tinta", hex: "#0E0E0E" },
        { label: "Clínico", hex: "#D63B2C" },
      ],
      sampleQuote: "Musculação e condicionamento físico para quem passou dos 35 — direto ao ponto.",
    },
    b: {
      id: "b",
      code: "B Ginásio",
      name: "Ginásio",
      badge: "Obsidiana · Laboratório Escuro",
      summary:
        "Fundo escuro obsidiana (#0A0B0A) no estilo Until Labs, escultura flutuando sem caixa e leitura clínica em esmeralda luminosa.",
      typography: "Grotesca Firme (800) + Índices [ 01 ]",
      swatches: [
        { label: "Obsidiana", hex: "#0A0B0A" },
        { label: "Placa", hex: "#121412" },
        { label: "Branco", hex: "#F5F5F7" },
        { label: "Esmeralda", hex: "#2AC780" },
      ],
      sampleQuote: "Precisão de laboratório aplicada ao treino presencial depois dos 35.",
    },
    c: {
      id: "c",
      code: "C Mármore",
      name: "Mármore",
      badge: "Travertino · Editorial Clássico",
      summary:
        "Travertino quente (#F4F0E8), serifa editorial clássica, azul-petróleo profundo e detalhes em cobre para um ritmo mais sereno.",
      typography: "Serifa Clássica + Sans Limpa",
      swatches: [
        { label: "Travertino", hex: "#F4F0E8" },
        { label: "Papel", hex: "#FBF9F4" },
        { label: "Petróleo", hex: "#18454C" },
        { label: "Cobre", hex: "#B57242" },
      ],
      sampleQuote: "Corpo forte aos 40, 50 e 60 para continuar fazendo tudo o que você gosta.",
    },
  },

  /* Coordenadas exatas medidas a partir da silhueta alinhada do Discóbolo */
  anatomyZones: [
    {
      id: "shoulder",
      num: "01",
      label: "Deltoides",
      x: 68.5,
      y: 33.5,
      muscles: "Ombros, manguito rotador, trapézio e braço",
      specialties: ["Musculação", "Calistenia", "Crossfit"],
      jucaNote:
        "Seguram o disco há 2.400 anos — e a sua mala no bagageiro do avião sem travar o ombro.",
    },
    {
      id: "core",
      num: "02",
      label: "Oblíquos",
      x: 50.5,
      y: 42.5,
      muscles: "Peitoral, oblíquos, abdômen e estabilização",
      specialties: ["Pilates", "Yoga", "Saúde"],
      jucaNote:
        "Responsáveis pela torção. Este aqui está trabalhando muito.",
    },
    {
      id: "legs",
      num: "03",
      label: "Quadríceps",
      x: 47.0,
      y: 57.5,
      muscles: "Quadríceps, glúteos, joelho e panturrilha",
      specialties: ["Treino de Força", "Corrida", "Funcional"],
      jucaNote:
        "Quem pula treino de perna descobre o erro no primeiro lance de escada sem elevador.",
    },
    {
      id: "posture",
      num: "04",
      label: "Coluna & Base",
      x: 40.5,
      y: 27.5,
      muscles: "Cervical, paravertebrais e alinhamento global",
      specialties: ["Condicionamento Físico", "Pilates", "Nutrição"],
      jucaNote:
        "O segredo discreto de levantar da cama sem trilha sonora.",
    },
  ],

  disciplines: [
    {
      id: "forca",
      name: "Musculação & Treino de Força",
      tag: "Base essencial",
      summary:
        "O alicerce para proteger articulações, manter massa muscular após os 35 e ganhar autonomia real no dia a dia.",
      howJucaUses:
        "Sem ficha copiada da internet: carga progressiva respeitando histórico de joelho, lombar e ombro, com explicação simples de cada movimento.",
    },
    {
      id: "condicionamento",
      name: "Condicionamento Físico",
      tag: "Fôlego no dia a dia",
      summary:
        "Subir escadas, viajar, brincar com filhos ou trabalhar o dia inteiro sem sentir que a bateria acabou às 15h.",
      howJucaUses:
        "Combina blocos curtos e controlados de esforço e recuperação, adaptados ao seu ponto de partida.",
    },
    {
      id: "corrida",
      name: "Corrida",
      tag: "Rua ou esteira",
      summary:
        "Da primeira caminhada intercalada com trote até provas de 5 km ou 10 km, fortalecendo antes para não machucar.",
      howJucaUses:
        "Planilha realista de 2 a 3 dias por semana, sempre casada com reforço de quadril, panturrilha e core.",
    },
    {
      id: "funcional",
      name: "Treino Funcional",
      tag: "Movimento útil",
      summary:
        "Empurrar, puxar, agachar, girar e carregar peso com eficiência — os gestos que o corpo realmente usa fora da academia.",
      howJucaUses:
        "Dinâmico e variado para quem enjoa fácil da rotina repetitiva de aparelhos tradicionais.",
    },
    {
      id: "crossfit",
      name: "Crossfit",
      tag: "Energia & desafio",
      summary:
        "Treinos intensos e técnicos na medida certa, com escalonamento inteligente para quem busca superação sem loucura.",
      howJucaUses:
        "Ajuste técnico cuidadoso de movimentos complexos e controle de volume para manter consistência e saúde.",
    },
    {
      id: "calistenia",
      name: "Calistenia",
      tag: "Peso do próprio corpo",
      summary:
        "Controle corporal usando barras, argolas, paralelas ou o próprio chão, ótimo para ganhar força relativa e mobilidade.",
      howJucaUses:
        "Progressões acessíveis (nada de exigir bandeira humana no primeiro mês — começamos pelo controle básico e seguro).",
    },
    {
      id: "pilates",
      name: "Pilates",
      tag: "Estabilidade & coluna",
      summary:
        "Controle de centro (core), alinhamento postural e alívio de tensões acumuladas por horas sentado no computador.",
      howJucaUses:
        "Integrado no aquecimento ou como sessão dedicada para melhorar amplitude e consciência corporal.",
    },
    {
      id: "yoga",
      name: "Yoga",
      tag: "Mobilidade & mente",
      summary:
        "Respiração, flexibilidade funcional e desaceleração para equilibrar semanas corridas de trabalho e família.",
      howJucaUses:
        "Práticas práticas e pé no chão — sem precisar virar contorcionista para colher os benefícios.",
    },
    {
      id: "nutricao",
      name: "Saúde & Orientações de Nutrição",
      tag: "Hábitos sustentáveis",
      summary:
        "Organização simples de alimentação, hidratação, sono e rotina para potencializar o treino sem terrorismo nutricional.",
      howJucaUses:
        "Metas reais e mensuráveis no dia a dia (água, proteína básica, passos) e encaminhamento a nutricionista parceiro quando clínico.",
    },
  ],

  landing: {
    heroTitle: "Ninguém\nnasce\nestátua.",
    heroSubtitle:
      "Musculação e condicionamento físico para quem passou dos 35 e quer chegar inteiro aos 80. Presencial, de perto e sem cara fechada.",
    heroJucaAside:
      "“Se um aplicativo de treino precisar de manual em PDF para você abrir a série de terça, o erro é do aplicativo — não é seu.” — Juca Moreno",
    ctaPrimary: "Marcar avaliação",
    ctaSecondary: "Ver horários livres",
    ctaStudent: "Já é aluno (entrar)",
    heroHint: "Passe o mouse: raio-x grátis · Clique na estátua para animar.",

    stats: [
      { value: "35+", label: "Foco em longevidade real" },
      { value: "9 frentes", label: "Força, mobilidade e fôlego" },
      { value: "100% simples", label: "Zero senhas difíceis" },
    ],

    audiences: [
      {
        num: "01",
        title: "Parou faz tempo e quer voltar inteiro",
        desc: "Começamos respeitando o ritmo atual das suas articulações e da sua agenda, sem tentar compensar cinco anos parados em uma terça-feira.",
      },
      {
        num: "02",
        title: "Passa o dia sentado e sente o corpo travado",
        desc: "Combinamos musculação segura com doses certeiras de pilates, yoga e mobilidade para aliviar lombar, pescoço e ombros.",
      },
      {
        num: "03",
        title: "Quer mais fôlego, força e menos remédio",
        desc: "Treinos práticos de força e condicionamento pensados para exames em dia, sono melhor e energia de sobra no fim da tarde.",
      },
      {
        num: "04",
        title: "Detesta aplicativos complicados",
        desc: "Aqui não tem 40 botões piscando. Você abre no celular, vê o treino de hoje em letra grande, confere horários livres do Juca e marca o que fez.",
      },
    ],

    steps: [
      {
        num: "Passo 01",
        title: "Conversa franca e avaliação presencial",
        desc: "Antes de pegar qualquer halter, conversamos sobre histórico, dores, exames e quanto tempo real você tem na semana.",
      },
      {
        num: "Passo 02",
        title: "Plano sob medida e horário combinado",
        desc: "Você escolhe seus horários direto na agenda do Juca e recebe seu treino claro no celular — sem precisar baixar app na loja.",
      },
      {
        num: "Passo 03",
        title: "Acompanhamento de verdade",
        desc: "Nas aulas presenciais e entre elas, você marca se o treino ficou leve, na medida ou pesado, e o Juca ajusta tudo pessoalmente.",
      },
    ],

    jucaBio: {
      title: "Quem é Juca Moreno",
      lead: "Especialista em Musculação e Condicionamento Físico pela JM Atividade Física, conhecido por unir técnica séria, olho atento na execução e leveza para tornar o treino o melhor momento do dia.",
      paragraphs: [
        "Depois de atender centenas de alunos fora do estereótipo 'atleta de rede social', o Juca percebeu duas verdades: gente ocupada precisa de método direto, e ninguém sustenta uma rotina onde não se sente à vontade.",
        "Por isso o trabalho mistura base forte de musculação com ferramentas de corrida, calistenia, funcional, pilates, yoga, crossfit e educação de hábitos — sempre dosado para o seu objetivo, nunca o contrário.",
      ],
      humorQuote:
        "“Meu papel não é gritar frases de efeito no seu ouvido — é garantir que você treine bem, entenda o porquê de cada movimento e saia da aula melhor do que entrou.”",
    },

    formats: [
      {
        name: "Presencial Individual",
        tag: "Mais procurado",
        featured: true,
        desc: "Atenção 100% dedicada em cada repetição, ajuste de postura em tempo real e flexibilidade na agenda presencial.",
        bullets: [
          "Sessões presenciais 1x a 4x na semana",
          "Treino extra guiado para dias sozinho",
          "Agenda transparente para remarcar sem atrito",
        ],
      },
      {
        name: "Presencial em Dupla / Casal",
        tag: "Treino compartilhado",
        featured: false,
        desc: "Treinem juntos no mesmo horário com cargas e objetivos individualizados para cada um.",
        bullets: [
          "Mesmo horário, séries adaptadas por pessoa",
          "Ótimo para manter o compromisso mútuo",
          "Acesso individual à área de evolução",
        ],
      },
      {
        name: "Acompanhamento Híbrido",
        tag: "Presencial + Planilha",
        featured: false,
        desc: "Encontros presenciais quinzenais ou mensais para técnica + acompanhamento semanal simples pela plataforma.",
        bullets: [
          "Checagem presencial de postura e cargas",
          "Ajustes semanais pelos seus check-ins",
          "Contato direto pelo WhatsApp para dúvidas",
        ],
      },
    ],

    testimonials: [
      {
        name: "Cláudia M., 44 anos",
        note: "Texto editável de exemplo",
        quote:
          "Achei que ia precisar aprender mexer em mais um sistema difícil, mas abro o link, vejo meu treino com letra grande e sei até quando o Juca tem horário livre na sexta.",
      },
      {
        name: "Roberto S., 52 anos",
        note: "Texto editável de exemplo",
        quote:
          "Voltei depois de 6 anos parado com dor no joelho. Em quatro meses, além de zerar o desconforto, voltei aos meus 5 km — e ainda sobra fôlego para conversar na volta.",
      },
      {
        name: "Marcelo N., 61 anos",
        note: "Texto editável de exemplo",
        quote:
          "O que me prendeu foi o clima humano: treino sério, sem gritaria, e com explicação clara do porquê de cada exercício.",
      },
    ],

    faqs: [
      {
        q: "Preciso baixar algum aplicativo ou lembrar de senha difícil?",
        a: "Não. A plataforma funciona direto no navegador do seu celular, como uma página comum. Você entra por um link rápido enviado pelo Juca no WhatsApp — zero instalação.",
      },
      {
        q: "Nunca treinei ou estou há anos parado. Esse método serve para mim?",
        a: "Serve exatamente para você. A maioria dos alunos tem 35+ anos e começou (ou recomeçou) do zero, ajustando carga, mobilidade e fôlego gradualmente.",
      },
      {
        q: "Como funciona para saber quando o Juca está livre?",
        a: "Na aba Agenda dentro da Área do Aluno, você vê apenas o que importa: 'Seu horário', 'Livre' ou 'Ocupado'. Ninguém vê o nome de outros alunos, e dá para pedir ou agendar em dois toques.",
      },
      {
        q: "Preciso fazer Crossfit ou Yoga obrigatoriamente?",
        a: "Claro que não! As 9 frentes são a caixa de ferramentas do Juca. Se você quer foco só em musculação e caminhada, ou musculação + pilates para a coluna, o plano segue o que funciona para você.",
      },
      {
        q: "Os textos, fotos e valores desta página podem ser alterados depois?",
        a: "Sim, 100%. Tudo neste protótipo foi separado em um arquivo único editável e também há uma aba 'Edição Rápida' no Painel do Juca para testar ajustes na hora.",
      },
    ],
  },

  days: [
    { key: "seg", short: "Seg", label: "Segunda" },
    { key: "ter", short: "Ter", label: "Terça" },
    { key: "qua", short: "Qua", label: "Quarta" },
    { key: "qui", short: "Qui", label: "Quinta" },
    { key: "sex", short: "Sex", label: "Sexta" },
    { key: "sab", short: "Sáb", label: "Sábado" },
  ],

  hours: [
    "06:00", "07:00", "08:00", "09:00", "10:00", "11:00", "12:00",
    "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00",
  ],

  initialStudents: [
    {
      id: "claudia",
      name: "Cláudia Mendes",
      firstName: "Cláudia",
      age: 44,
      goal: "Ganhar força, disposição e proteger ombros/coluna",
      modality: "Presencial 3x/semana · Força + Pilates",
      status: "em_dia",
      statusLabel: "Em dia",
      lastWorkoutLabel: "Ontem às 08:15",
      weeklyGoal: 3,
      weeklyDone: 2,
      monthTrainedDays: [1, 3, 5, 8, 10, 12, 15, 17, 19, 22, 24],
      coachNote:
        "Cláudia, semana passada seu agachamento ficou super firme! Hoje foca em respirar soltando o ar na subida. Se o ombro direito chiar no desenvolvimento, me chama ou deixa anotado aqui.",
      todayTitle: "Treino A · Força Global & Coluna",
      todayDuration: "50 min · Presencial ou Guia",
      exercises: [
        {
          id: "cl-1",
          name: "Mobilidade de Ombro + Gato-Vaca (Pilates)",
          focus: "Aquecimento articular",
          sets: 2,
          reps: "10 mov.",
          rest: 30,
          load: "Peso corporal",
          tip: "Movimento lento, sem forçar o pescoço. Prepare os ombros antes da carga.",
          done: true,
        },
        {
          id: "cl-2",
          name: "Agachamento com Halter (Taça / Goblet)",
          focus: "Pernas e glúteos",
          sets: 3,
          reps: "12 reps",
          rest: 60,
          load: "10 kg",
          tip: "Pés firmes no chão, joelhos apontando na direção dos dedos. Desça até onde a coluna ficar reta.",
          done: true,
        },
        {
          id: "cl-3",
          name: "Remada Baixa Sentada (Pegada Neutra)",
          focus: "Costas e postura",
          sets: 3,
          reps: "12 reps",
          rest: 60,
          load: "25 kg",
          tip: "Puxe os cotovelos para trás como se quisesse guardar os ombros no bolso da calça.",
          done: false,
        },
        {
          id: "cl-4",
          name: "Supino Reto com Halteres",
          focus: "Peitoral e braços",
          sets: 3,
          reps: "10 reps",
          rest: 60,
          load: "7 kg cada",
          tip: "Cotovelos levemente fechados (45°), sem abrir demais para poupar o ombro.",
          done: false,
        },
        {
          id: "cl-5",
          name: "Prancha Inclinada no Banco",
          focus: "Core & estabilidade",
          sets: 3,
          reps: "30 seg.",
          rest: 45,
          load: "Peso corporal",
          tip: "Contraia abdômen e glúteos juntos — não deixe o quadril cair.",
          done: false,
        },
      ],
      comparisons: [
        { metric: "Disposição no fim do dia", start: "Nota 5 / 10", current: "Nota 8 / 10" },
        { metric: "Agachamento Goblet", start: "Peso corporal", current: "10 kg (3×12)" },
        { metric: "Desconforto lombar", start: "Frequente", current: "Raro" },
      ],
      habits: [
        { id: "h-agua", label: "Beber 2 litros de água hoje", done: true },
        { id: "h-passos", label: "Caminhada leve de 20 min pós-almoço", done: false },
        { id: "h-sono", label: "Desligar telas 30 min antes de dormir", done: false },
      ],
      lastCheckin: { rpe: "Na medida", note: "Senti as pernas trabalhando bem, zero dor no joelho.", when: "Há 2 dias" },
    },

    {
      id: "roberto",
      name: "Roberto Silveira",
      firstName: "Roberto",
      age: 52,
      goal: "Condicionamento, força de joelho e voltar aos 5 km de corrida",
      modality: "Presencial 2x/semana + Corrida leve",
      status: "feedback",
      statusLabel: "Enviou feedback",
      lastWorkoutLabel: "Hoje às 07:00",
      weeklyGoal: 3,
      weeklyDone: 1,
      monthTrainedDays: [2, 4, 9, 11, 16, 18, 23],
      coachNote:
        "Roberto, vi seu comentário sobre a corrida de domingo! Reduzi um pouco a carga do leg press hoje para manter seu joelho zero bala para o trote de quinta.",
      todayTitle: "Treino B · Base de Corrida & Força",
      todayDuration: "45 min · Presencial ou Guia",
      exercises: [
        {
          id: "rb-1",
          name: "Elevação de Quadril Unilateral (Ponte)",
          focus: "Glúteos e proteção do joelho",
          sets: 3,
          reps: "10 cada",
          rest: 45,
          load: "Peso corporal",
          tip: "Suba empurrando pelo calcanhar sem arquear a lombar.",
          done: false,
        },
        {
          id: "rb-2",
          name: "Puxada Alta na Polia",
          focus: "Dorsal e postura de corrida",
          sets: 3,
          reps: "12 reps",
          rest: 60,
          load: "35 kg",
          tip: "Peito aberto, puxe a barra em direção à clavícula.",
          done: false,
        },
        {
          id: "rb-3",
          name: "Panturrilha em Pé no Degrau",
          focus: "Tornozelo e amortecimento",
          sets: 3,
          reps: "15 reps",
          rest: 45,
          load: "Peso corporal",
          tip: "Desça devagar (2 segundos) para fortalecer o tendão de Aquiles.",
          done: false,
        },
        {
          id: "rb-4",
          name: "Trote Leve + Caminhada Intervalada",
          focus: "Condicionamento aeróbico",
          sets: 5,
          reps: "2 min trote / 1 min cam.",
          rest: 60,
          load: "Ritmo conversando",
          tip: "Se conseguir falar uma frase inteira correndo, está na zona ideal.",
          done: false,
        },
      ],
      comparisons: [
        { metric: "Fôlego na corrida", start: "1 min contínuo", current: "15 min contínuos" },
        { metric: "Frequência cardíaca em repouso", start: "78 bpm", current: "67 bpm" },
        { metric: "Cintura", start: "101 cm", current: "95 cm" },
      ],
      habits: [
        { id: "h-agua", label: "Beber 2,5 litros de água hoje", done: true },
        { id: "h-mob", label: "5 min de alongamento de panturrilha", done: true },
        { id: "h-sono", label: "Dormir pelo menos 7h", done: false },
      ],
      lastCheckin: { rpe: "Pesado", note: "A subida no último bloco puxou bastante o fôlego, mas terminei bem.", when: "Hoje" },
    },

    {
      id: "patricia",
      name: "Patrícia Lemos",
      firstName: "Patrícia",
      age: 39,
      goal: "Funcional + Crossfit adaptado sem dores no punho",
      modality: "Presencial 3x/semana",
      status: "em_dia",
      statusLabel: "Em dia",
      lastWorkoutLabel: "Ontem às 18:00",
      weeklyGoal: 3,
      weeklyDone: 3,
      monthTrainedDays: [1, 2, 4, 8, 9, 11, 15, 16, 18, 22, 23, 25],
      coachNote: "Patrícia, bateu a meta da semana! Quinta vamos testar sua primeira barra com elástico mais fino.",
      todayTitle: "Funcional & Metabólico Controlado",
      todayDuration: "50 min",
      exercises: [],
      comparisons: [
        { metric: "Flexões inclinadas", start: "4 reps", current: "15 reps" },
        { metric: "Energia matinal", start: "Baixa", current: "Alta" },
      ],
      habits: [],
      lastCheckin: { rpe: "Na medida", note: "Treino excelente, saí animada!", when: "Ontem" },
    },

    {
      id: "marcelo",
      name: "Marcelo Nogueira",
      firstName: "Marcelo",
      age: 61,
      goal: "Autonomia muscular, equilíbrio e alívio cervical",
      modality: "Presencial 2x/semana · Força + Yoga",
      status: "atencao",
      statusLabel: "Sem treinar há 4 dias",
      lastWorkoutLabel: "Há 4 dias",
      weeklyGoal: 2,
      weeklyDone: 0,
      monthTrainedDays: [2, 5, 9, 12, 16, 19],
      coachNote: "Marcelo, tudo tranquilo com a viagem? Quando voltar, separamos um horário leve para reativar devagar.",
      todayTitle: "Força Segura & Equilíbrio",
      todayDuration: "45 min",
      exercises: [],
      comparisons: [
        { metric: "Sentar e levantar sem apoio", start: "Com dificuldade", current: "Fluido" },
        { metric: "Mobilidade de ombro", start: "Limitada", current: "Completa" },
      ],
      habits: [],
      lastCheckin: { rpe: "Leve", note: "Semana corrida no trabalho.", when: "Há 4 dias" },
    },

    {
      id: "fernanda",
      name: "Fernanda Castro",
      firstName: "Fernanda",
      age: 47,
      goal: "Emagrecimento sustentável e fortalecimento pós-sedentarismo",
      modality: "Presencial 2x/semana + Hábitos",
      status: "em_dia",
      statusLabel: "Em dia",
      lastWorkoutLabel: "Ontem às 09:00",
      weeklyGoal: 2,
      weeklyDone: 2,
      monthTrainedDays: [3, 6, 10, 13, 17, 20, 24],
      coachNote: "Fernanda, constância impecável este mês! Mantemos o foco na técnica da remada.",
      todayTitle: "Circuito Força & Fôlego",
      todayDuration: "45 min",
      exercises: [],
      comparisons: [
        { metric: "Constância mensal", start: "2x/mês", current: "8x/mês" },
      ],
      habits: [],
      lastCheckin: { rpe: "Na medida", note: "Suando na medida certa!", when: "Ontem" },
    },
  ],

  /* Grade semanal compartilhada (sincroniza Área do Aluno ↔ Painel do Juca) */
  initialSchedule: {
    "seg-07:00": { type: "student", studentId: "roberto", focus: "Força + Base de Corrida", attended: true },
    "seg-08:00": { type: "student", studentId: "claudia", focus: "Força Global & Coluna", attended: true },
    "seg-09:00": { type: "student", studentId: "fernanda", focus: "Circuito Força", attended: true },
    "seg-12:00": { type: "blocked", reason: "Almoço do Juca" },
    "seg-18:00": { type: "student", studentId: "patricia", focus: "Funcional & Crossfit", attended: true },

    "ter-07:00": { type: "student", studentId: "marcelo", focus: "Força & Mobilidade", attended: false },
    "ter-08:00": { type: "blocked", reason: "Deslocamento" },
    "ter-10:00": { type: "student", studentId: "roberto", focus: "Reforço Joelho", attended: false },
    "ter-12:00": { type: "blocked", reason: "Almoço do Juca" },
    "ter-17:00": { type: "student", studentId: "fernanda", focus: "Treino B", attended: false },

    "qua-08:00": { type: "student", studentId: "claudia", focus: "Treino A · Presencial", attended: false },
    "qua-12:00": { type: "blocked", reason: "Almoço do Juca" },
    "qua-18:00": { type: "student", studentId: "patricia", focus: "Força Técnica", attended: false },

    "qui-07:00": { type: "student", studentId: "roberto", focus: "Corrida + Core", attended: false },
    "qui-09:00": { type: "student", studentId: "marcelo", focus: "Equilíbrio & Yoga", attended: false },
    "qui-12:00": { type: "blocked", reason: "Almoço do Juca" },
    "qui-19:00": { type: "student", studentId: "fernanda", focus: "Força Geral", attended: false },

    "sex-08:00": { type: "student", studentId: "claudia", focus: "Pilates + Força", attended: false },
    "sex-12:00": { type: "blocked", reason: "Almoço do Juca" },
    "sex-18:00": { type: "student", studentId: "patricia", focus: "Metabólico", attended: false },

    "sab-09:00": { type: "student", studentId: "roberto", focus: "Treino ao ar livre", attended: false },
    "sab-14:00": { type: "blocked", reason: "Fim de semana livre" },
    "sab-15:00": { type: "blocked", reason: "Fim de semana livre" },
    "sab-16:00": { type: "blocked", reason: "Fim de semana livre" },
    "sab-17:00": { type: "blocked", reason: "Fim de semana livre" },
    "sab-18:00": { type: "blocked", reason: "Fim de semana livre" },
    "sab-19:00": { type: "blocked", reason: "Fim de semana livre" },
    "sab-20:00": { type: "blocked", reason: "Fim de semana livre" },
  },
};
