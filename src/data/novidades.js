  // Histórico de atualizações exibido no modal "O que tem de novo".
  // Ao lançar uma nova versão, basta adicionar um objeto no topo desta lista
  // e atualizar NOVIDADES_VERSAO — o selo e o aviso de novidade mudam sozinhos.
  var NOVIDADES_VERSAO = 'v8.0';

  var NOVIDADES = [
    {
      versao: 'v8.0',
      titulo: 'Cartão de Item (PNG/VTT), Enciclopédia por Função, Receitas Descobertas e PWA com aviso de atualização',
      novo: [
        'Cartão do Item pronto: clique em "Cartão PNG" no painel de resultado para gerar uma carta visual 2× HD em 6 estilos (Forja, Arcano, Bombas, Herbalismo, Pergaminho e Carta Mítica) com os efeitos visuais reais de cada modo (brasas, éter/cristais, ondas de pólvora e folhas), baixar em .png ou copiar em Markdown formatado para Discord e Obsidian/VTT.',
        'Enciclopédia de Materiais (botão "Explorar catálogo" na Forja): filtre os 69 materiais do Guia (+ Homebrew) por função (corpo a corpo, distância, armadura, escudo, foco ou base de encantamento), tier, categoria, peso leve (÷2), Material Vivo, indestrutível (∞) e receitas conhecidas, aplicando direto na Forja em 1 clique.',
        'Registro de Receitas Descobertas (p. 128): marque quais materiais Tier A e S você já descobriu na campanha, anote diagramas de itens mágicos com raridade e origem, tudo salvo no navegador e incluído no Backup .json.',
        'PWA completo com manifest.webmanifest dedicado e aviso discreto "Nova versão disponível — Atualizar agora" quando sair atualização no site.'
      ],
      alterado: [
        'Corrigido o modo Para venda com "Já tenho os materiais" ligado (Forja, Comparador e Bombas/Munições/Pólvora): o preço de venda agora usa a base de referência sem posse + margem de lucro em vez de zerar.',
        'Cache offline atualizado para forjador-v8-0 sem recarregar a página à força durante uma sessão.'
      ]
    },
    {
      versao: 'v7.6',
      titulo: 'Usos por descanso, Durabilidade, Compra de ramos e Forjar + Pagar',
      novo: [
        'Marcadores de usos por Descanso Longo dentro de Economia de Ação (Trabalho Braçal, Aprimoramento Meticuloso e espaços de magia da Forja Arcana 1º–4º círculo), zerados automaticamente pelo botão "Descanso longo (+1d)" com opção de Desfazer.',
        'Rastreador de Durabilidade dos Itens (p. 172–173) com cadastro manual ou importação em 1 clique da Forja atual, botões de Desgastar (↓), Reparar (↑) e Restaurar na escala d100 → d4 → Quebrado.',
        'Botão "Comprar pela Carteira" na Lista de Compras de Herbalismo: paga os ramos faltantes direto na Carteira e já soma no Estoque dos 8 Ramos, com Desfazer.',
        'Botão "Forjar + Pagar" no Estoque de Matéria-Prima: desconta os kg da mochila e o ouro da Carteira de uma só vez, com Desfazer.'
      ],
      alterado: [
        'Backup completo em .json agora inclui também os itens de Durabilidade e os usos marcados por descanso.'
      ]
    },
    {
      versao: 'v7.5',
      titulo: 'Carteira de moedas, forja direta do estoque e abas reorganizadas',
      novo: [
        'Carteira (PO, PP e PC) disponível nas 4 abas: edite moedas direto, registre ganhos e gastos com motivo e histórico das últimas 8 movimentações, pague o item atual (ou receba o valor em modo venda) e quite a Lista da sessão pendente com um clique, com Desfazer e inclusão no Backup .json.',
        'Estoque de Matéria-Prima com ajuste rápido de peso (−1, −0,5, +0,5 e +1 kg) em cada card e botão "Forjar item atual", que calcula o peso final em kg (incluindo Estrutura Leve e o dobro em O Melhor dos Melhores) e desconta direto dos materiais na mochila com opção de Desfazer.',
        'Busca padronizada no Estoque de Matéria-Prima agrupada por categoria e tier, selos coloridos de tier nos cards e filtro que aceita nome, tier, categoria ou nota.'
      ],
      alterado: [
        'Seções recolhíveis reorganizadas nas 4 abas: ferramentas de uso diário (Lista da sessão, Favoritos, Carteira, Estoque e Manutenção) primeiro; referências (Economia de Ação, Referência Rápida e Tabela dos 8 Ramos) e cadastros Homebrew no final.',
        'Economia de Ação e Referência Rápida passaram a aparecer em todas as 4 abas, e o resumo tático em Bombas foi unificado numa barra única.'
      ]
    },
    {
      versao: 'v7.4',
      titulo: 'Atalhos práticos em todas as oficinas e ajustes de progressão',
      novo: [
        'Forja: botão "Encantar item →" para levar o equipamento direto para a aba Arcano & Alquimia em um clique, e filtro de busca nos Projetos Favoritos.',
        'Arcano & Alquimia: verificação automática se o item da Forja já possui StarWood (Raro), StarStone (Muito Raro) ou StarMetal (Lendário).',
        'Bombas: resumo tático em pílulas (CD de detonação, alcance, raio e pólvora) e contador de cargas de pólvora na mochila com botão de descontar e inclusão no Backup .json.',
        'Herbalismo: botão "Copiar lista de compras" e destaque automático dos ramos usados pela receita atual na Tabela dos 8 Ramos.',
        'Lista da sessão: botão "Discord" para copiar a lista já formatada com negrito e marcadores.'
      ],
      alterado: [
        'Modo Progressão refinado: Arquétipo, Manutenção Diária no Grupo e "Descanso longo (+1d)" agora aparecem só a partir do 3º nível; "Energia de item desencantado" só em Forja Arcana (3º+); sub-aba Transmutação só quando o personagem tem Transmutação; texto de Prodígio só a partir do 2º nível.',
        'Etiqueta de oficina nos Projetos Favoritos passou a diferenciar itens da aba Arcano e o cache offline foi atualizado.'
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
        'Controle de horas de Downtime (+4h, +8h, +12h) na Lista da sessão, Referência Rápida dos 20 níveis e Backup completo em arquivo .json.'
      ],
      alterado: [
        'Rodapé reorganizado com exportação e importação de backup ao lado de restaurar padrão.'
      ]
    },
    {
      versao: 'v6.2',
      titulo: 'Núcleo compartilhado entre calculadoras',
      novo: [
        'Camada compartilhada de moedas, busca, tema, controles e links, preparando a mesma base usada na Calculadora do Cozinheiro.'
      ],
      alterado: [
        'Arquivos do núcleo desacoplados da Forja e validados por teste automatizado.'
      ]
    },
    {
      versao: 'v6.1',
      titulo: 'Sistema completo de moedas (PO, PP e PC)',
      novo: [
        'Seletor de moeda (PO, PP e PC) nos campos de preço e exibição detalhada de troco em moedas de D&D.'
      ],
      alterado: [
        'Arredondamento fiel em PO, PP e PC (sem electro nem platina) com piso mínimo de 1 PC.'
      ]
    },
    {
      versao: 'v6.0',
      titulo: 'Separação das regras e melhorias de busca e acessibilidade',
      novo: [
        'Camada de regras puras separada da interface, permitindo testar cada fórmula do Guia automaticamente.'
      ],
      alterado: [
        'Correções na busca sem acento, no cálculo de PDE negativo ou fracionário e na acessibilidade dos controles.'
      ]
    },
    {
      versao: 'v5.0',
      titulo: 'Peso em kg, lucro líquido e polimento das 3 oficinas',
      novo: [
        'Peso em kg dos equipamentos (com ajuste automático de materiais leves como Mithral e Quitina) somado na Lista da sessão.',
        'Lucro líquido na venda, colinha de dureza, atalhos de busca e compartilhamento da Lista da sessão por link.',
        'Botão para limpar apenas os itens já concluídos na Lista da sessão.'
      ],
      alterado: [
        'Vantagens, desvantagens e modificações filtradas conforme o tipo de item escolhido.',
        'Efeitos de pólvoras separados entre armas de fogo e bombas, e remoção de roladores automáticos no Herbalismo.',
        'Ajustes de contraste no tema escuro e acabamento no celular.'
      ]
    },
    {
      versao: 'v4.0',
      titulo: 'Oficinas de Bombas e Herbalismo e Comparador de Materiais',
      novo: [
        'Aba Bombas & Munições com as 16 bombas e bombinhas (p. 216–220), munições e 11 pólvoras do Guia.',
        'Aba Herbalismo & Poções com as 23 receitas herbáceas e a tabela dos 8 ramos (p. 148–150).',
        'Comparador de Materiais lado a lado (até 3 materiais no mesmo item).',
        'Link compartilhável de receita e marcação de feito + quantidade na Lista da sessão.'
      ],
      alterado: [
        'Cada oficina ganhou paleta própria e fundo animado temático (brasas na Forja, névoa com pólvora em Bombas e folhas no Herbalismo).'
      ]
    },
    {
      versao: 'v3.0',
      titulo: 'Animações refinadas e experiência no celular',
      novo: [
        'Indicador deslizante nos botões segmentados e animações suaves de abertura e remoção de itens.'
      ],
      alterado: [
        'Acabamento visual das moedas e selos de tier (D a S).',
        'Alvos de toque ampliados, barra do topo ajustada e alinhamento melhorado em telas pequenas.'
      ]
    },
    {
      versao: 'v2.0',
      titulo: 'Catálogo completo do livro, Lista da sessão e uso offline',
      novo: [
        'Catálogo completo de materiais do Guia, equipamentos que faltavam (Boleadeira, Rede e focos) e modificações de munição (p. 160).',
        'Modos de Conserto, Criações Automáticas e Excalibur (20º nível).',
        'Lista da sessão, botão "Copiar resultado", painéis "Como funciona?" sob demanda e funcionamento sem internet (PWA).'
      ],
      alterado: [
        'Bloqueios automáticos conforme o tipo de item e valores exibidos em moedas de D&D (PO, PP e PC).'
      ]
    },
    {
      versao: 'v1.0',
      titulo: 'Primeira versão da Calculadora do Forjador',
      novo: [
        'Cálculo completo de forja do Guia de Xyleff Sualky com múltiplos materiais e desconto do talento Artesão (uma compra −20% ou duas compras −36%).',
        'Painel de resultado em formato de recibo, comparativo contra ferreiro comum e barra de custo fixa no celular.',
        'Tema claro e noturno com transição em onda, brasas animadas opcionais e "Desfazer" ao restaurar padrão.'
      ],
      alterado: []
    }
  ];
