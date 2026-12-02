  // Histórico de atualizações exibido no modal "O que tem de novo".
  // Ao lançar uma nova versão, basta adicionar um objeto no topo desta lista
  // e atualizar NOVIDADES_VERSAO — o selo e o aviso de novidade mudam sozinhos.
  var NOVIDADES_VERSAO = 'v7.4';

  var NOVIDADES = [
    {
      versao: 'v7.4',
      titulo: 'Atalhos práticos em todas as oficinas',
      novo: [
        'Forja: botão "Encantar item →" para levar o equipamento direto para a aba Arcano & Alquimia em um clique, e filtro de busca nos Projetos Favoritos.',
        'Arcano & Alquimia: verificação automática se o item da Forja já possui StarWood (Raro), StarStone (Muito Raro) ou StarMetal (Lendário).',
        'Bombas: resumo tático em pílulas (CD de detonação, alcance, raio e pólvora) e contador de cargas de pólvora na mochila com botão de descontar.',
        'Herbalismo: botão "Copiar lista de compras" e destaque automático dos ramos usados pela receita atual na Tabela dos 8 Ramos.',
        'Lista da sessão: botão "Discord" para copiar a lista já formatada com negrito e marcadores.'
      ],
      alterado: [
        'Etiqueta de oficina nos Projetos Favoritos agora diferencia itens da aba Arcano.'
      ]
    },
    {
      versao: 'v7.3',
      titulo: 'Ondas de choque nas explosões da aba Bombas',
      novo: [
        'Ondas de choque nas partículas da aba Bombas: anel largo expandindo nos clarões de fundo e micro-onda rápida toda vez que um grão de pólvora acende.'
      ],
      alterado: [
        'Efeito de fundo da aba Bombas mantém a fumaça e os grãos originais, agora com impacto visual em cada detonação.'
      ]
    },
    {
      versao: 'v7.2',
      titulo: 'Histórico de novidades e ajustes visuais',
      novo: [
        'Janela "O que tem de novo" acessível pelo topo e pelo rodapé, com todas as atualizações separadas entre novidades e alterações.',
        'Aviso discreto de atualização nova que some assim que você abre para ler.'
      ],
      alterado: [
        'Aba ativa no celular voltou a destacar com cor e contraste corretos nas 4 oficinas.',
        'Botão "+ Adicionar à lista" agora mostra "Adicionado" legível ao confirmar.',
        'Estoque dos 8 Ramos com mais espaço entre o nome da cor e os botões de quantidade.',
        'Barra do topo no celular sem divisores sobrando quando quebra de linha e contadores alinhados à direita nos blocos recolhíveis.'
      ]
    },
    {
      versao: 'v7.1',
      titulo: 'Partículas arcanas e ajustes de uso diário',
      novo: [
        'Partículas exclusivas na aba Arcano & Alquimia: nuvens de éter, micro-cristais facetados e estrelas cintilantes quando o Modo Arcano está ligado.',
        'Barra de Talentos de Arquétipo (Arquétipo Extra, p. 211, e Arquétipo Duplo, p. 214) liberando recursos de um segundo arquétipo.',
        'Equipamentos Homebrew (armas, armaduras e escudos próprios da mesa) integrados na Forja e no backup.',
        'Resumo de Economia de Ação do Forjador mostrando recursos ativos do seu nível e arquétipo.'
      ],
      alterado: [
        'Transmutação do Alquimista agora aceita PDE avulso além de itens da Forja.',
        'Lista da sessão ganhou botões "Abrir" (recarrega o item no formulário) e "Copiar" em cada entrada.',
        'Comparador de materiais passou a exibir as vantagens de cada material lado a lado.',
        'Todos os campos de busca abrem a lista completa ao clicar no campo vazio.'
      ]
    },
    {
      versao: 'v7.0',
      titulo: 'Aba Arcano & Alquimia, Progressão e Manutenção do Grupo',
      novo: [
        'Nova 4ª aba "Arcano & Alquimia" com encantamento de Itens Mágicos (p. 169), barra de Conjuração da Forja Arcana (CD e ataque) e Transmutação do Alquimista (p. 130–131).',
        'Modo Progressão no topo com Nível (1–20), Arquétipo e BP automático, mostrando só o que seu personagem já liberou.',
        'Manutenção Diária no Grupo (Aprimoramento Meticuloso, p. 126–127) para registrar itens aprimorados do grupo com duração de 24h.',
        'Botão "Descanso longo (+1d)" para avançar o dia na oficina e controlar o downtime.'
      ],
      alterado: [
        'Barra de oficinas reorganizada para 4 abas (Forja, Arcano & Alquimia, Bombas e Herbalismo), virando grade 2×2 no celular.',
        'Opções de nível alto na Forja ficam protegidas pela Progressão e não entram na conta antes do nível exigido.'
      ]
    },
    {
      versao: 'v6.3',
      titulo: 'Estoque de ramos, Downtime, Favoritos e Homebrew',
      novo: [
        'Estoque dos 8 Ramos no Herbalismo com opção "Do estoque" e Lista de Compras automática para a Lista da sessão.',
        'Projetos Favoritos para salvar receitas frequentes e recarregar em um clique.',
        'Materiais Homebrew com cadastro, edição e inclusão automática na busca e na Forja.',
        'Controle de horas de Downtime (+4h) na Lista da sessão, Referência Rápida dos 20 níveis e Backup completo em arquivo .json.'
      ],
      alterado: [
        'Rodapé reorganizado com exportação e importação de backup ao lado de restaurar padrão.'
      ]
    },
    {
      versao: 'v6.0',
      titulo: 'Oficinas de Bombas e Herbalismo',
      novo: [
        'Aba Bombas & Munições com cálculo de pólvora, cargas especiais e CD de detonação (8 + DES + BP com Mestre das Bombas).',
        'Aba Herbalismo & Poções com as 23 receitas do Guia (p. 148–150), tabela dos 8 ramos e modos de compra ou forrageamento.'
      ],
      alterado: [
        'Cada oficina ganhou paleta própria, ícone dedicado e partículas temáticas no fundo.',
        'Lista da sessão passou a reunir itens de todas as oficinas no mesmo resumo.'
      ]
    },
    {
      versao: 'v5.0',
      titulo: 'Forja completa do Guia de Xyleff Sualky',
      novo: [
        'Catálogo completo de equipamentos, materiais (Tiers D a S), modificações, dureza e peso em kg.',
        'Desconto de Artesão (duas compras ou uma compra), Obra-Prima, Pressa, Com Ajudante, venda com margem e conserto.',
        'Comparativo de preços contra ferreiro comum, Lista da sessão com "Desfazer" e compartilhamento por link.'
      ],
      alterado: [
        'Arredondamento fiel em PO, PP e PC (sem electro nem platina) com piso mínimo de 1 PC.'
      ]
    }
  ];
