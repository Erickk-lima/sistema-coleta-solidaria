// RF15 — Guia de separação de materiais recicláveis
export const GUIA_SEPARACAO = [
  {
    categoria: 'PLASTICO',
    titulo: 'Plástico',
    icone: '🧴',
    cor: '#ef4444',
    descricao:
      'Garrafas PET, embalagens de produtos de limpeza, potes de alimentos, sacolas limpas e tampas plásticas.',
    comoPreparar:
      'Esvazie completamente, passe uma água rápida para remover restos orgânicos e amasse as garrafas para reduzir volume.',
    naoPode: 'Embalagens metalizadas de salgadinhos, adesivos, esponjas de cozinha e plásticos muito engordurados.'
  },
  {
    categoria: 'PAPEL',
    titulo: 'Papel e Papelão',
    icone: '📦',
    cor: '#2563eb',
    descricao:
      'Caixas de papelão, jornais, revistas, folhas de caderno, envelopes e embalagens de papel limpas.',
    comoPreparar:
      'Mantenha seco e dobrado/desmontado. Remova fitas adesivas em excesso e grampos grandes quando possível.',
    naoPode: 'Papel higiênico, guardanapos sujos, caixas de pizza com gordura, papel carbono e fotografias.'
  },
  {
    categoria: 'VIDRO',
    titulo: 'Vidro',
    icone: '🫙',
    cor: '#16a34a',
    descricao:
      'Garrafas de bebidas, potes de conserva, frascos de perfume e recipientes de vidro inteiros ou quebrados.',
    comoPreparar:
      'Lave por dentro e retire tampas metálicas ou plásticas. Se estiver quebrado, embale em papelão grosso ou garrafa PET cortada e identifique para proteger o catador.',
    naoPode: 'Espelhos, lâmpadas fluorescentes, vidros temperados (pirex), porcelana e cerâmica.'
  },
  {
    categoria: 'METAL',
    titulo: 'Metal',
    icone: '🥫',
    cor: '#eab308',
    descricao:
      'Latinhas de alumínio (refrigerante/cerveja), latas de conserva (milho, sardinha), tampas metálicas e ferragens leves.',
    comoPreparar:
      'Retire restos de alimentos, enxágue e, se possível, amasse as latas de alumínio.',
    naoPode: 'Latas de tinta, aerossóis inflamáveis/inseticidas, pilhas e esponjas de aço enferrujadas.'
  },
  {
    categoria: 'ELETRONICO',
    titulo: 'Eletrônicos (E-lixo)',
    icone: '🔌',
    cor: '#7c3aed',
    descricao:
      'Cabos, carregadores, celulares antigos, teclados, mouses, placas eletrônicas e pequenos eletroportáteis.',
    comoPreparar:
      'Guarde em local seco, sem desmontar baterias inchadas, e separe cabos e acessórios.',
    naoPode: 'Lâmpadas quebradas misturadas ao lixo comum ou baterias perfuradas.'
  }
];

// RF16 — Pontos de coleta e cooperativas parceiras em Fortaleza
export const PONTOS_FORTALEZA = [
  {
    id: 1,
    nome: 'Sociedade Comunitária de Reciclagem de Lixo (SOCRELP)',
    tipo: 'Cooperativa Parceira',
    bairro: 'Pirambu / Cristo Redentor',
    endereco: 'Rua Nossa Senhora das Graças, 1080 — Pirambu, Fortaleza - CE',
    horario: 'Segunda a Sexta, das 08:00 às 17:00',
    materiaisAceitos: ['PLASTICO', 'PAPEL', 'VIDRO', 'METAL'],
    observacao: 'Uma das cooperativas pioneiras de Fortaleza em triagem e comercialização solidária.'
  },
  {
    id: 2,
    nome: 'Associação dos Catadores do Jangurussu (ASCAJAN)',
    tipo: 'Associação / Cooperativa Parceira',
    bairro: 'Jangurussu',
    endereco: 'Av. Castelo de Castro, s/n — Jangurussu, Fortaleza - CE',
    horario: 'Segunda a Sábado, das 07:30 às 16:30',
    materiaisAceitos: ['PLASTICO', 'PAPEL', 'VIDRO', 'METAL'],
    observacao: 'Recebe grandes volumes de recicláveis secos e apoia famílias catadoras da região sul.'
  },
  {
    id: 3,
    nome: 'Ecoponto Aldeota / Varjota',
    tipo: 'Ecoponto Municipal',
    bairro: 'Varjota',
    endereco: 'Rua Francisco Matos, esquina com Rua Tavares Coutinho — Varjota, Fortaleza - CE',
    horario: 'Segunda a Sábado, das 08:00 às 12:00 e 14:00 às 17:00',
    materiaisAceitos: ['PLASTICO', 'PAPEL', 'VIDRO', 'METAL', 'ELETRONICO'],
    observacao: 'Entrega voluntária gratuita para moradores da Regional II.'
  },
  {
    id: 4,
    nome: 'Ecoponto Benfica',
    tipo: 'Ecoponto Municipal',
    bairro: 'Benfica',
    endereco: 'Rua Senador Pompeu, próximo à Av. 13 de Maio — Benfica, Fortaleza - CE',
    horario: 'Segunda a Sábado, das 08:00 às 12:00 e 14:00 às 17:00',
    materiaisAceitos: ['PLASTICO', 'PAPEL', 'VIDRO', 'METAL', 'ELETRONICO'],
    observacao: 'Ponto de entrega voluntária com suporte ao programa Recicla Fortaleza.'
  },
  {
    id: 5,
    nome: 'Ecoponto Messejana',
    tipo: 'Ecoponto Municipal',
    bairro: 'Messejana',
    endereco: 'Rua Angélica Gurgel, esquina com Rua Dr. Pergentino Maia — Messejana, Fortaleza - CE',
    horario: 'Segunda a Sábado, das 08:00 às 12:00 e 14:00 às 17:00',
    materiaisAceitos: ['PLASTICO', 'PAPEL', 'VIDRO', 'METAL', 'ELETRONICO'],
    observacao: 'Atende moradores da Grande Messejana para descarte seletivo.'
  },
  {
    id: 6,
    nome: 'Cooperativa de Catadores Rosa Virgínia',
    tipo: 'Cooperativa Parceira',
    bairro: 'Conjunto Ceará',
    endereco: 'Av. Ministro Albuquerque Lima, 1420 — Conjunto Ceará, Fortaleza - CE',
    horario: 'Segunda a Sexta, das 08:00 às 17:00',
    materiaisAceitos: ['PLASTICO', 'PAPEL', 'METAL'],
    observacao: 'Foco em triagem de plásticos, papelão e metais na zona oeste.'
  }
];