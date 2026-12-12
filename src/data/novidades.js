  // Histórico de atualizações exibido no modal "O que tem de novo".
  // Ao lançar uma nova versão, basta adicionar um objeto no topo desta lista
  // e atualizar NOVIDADES_VERSAO — o selo e o aviso de novidade mudam sozinhos.
  var NOVIDADES_VERSAO = 'v9.9.1';

  var NOVIDADES = [
    {
      versao: 'v9.9.1',
      titulo: 'Prints do Guia no mesmo padrão',
      alterado: [
        'O primeiro print do Guia foi refeito com um item montado e o botão Mais, no mesmo padrão de marcações das três calculadoras.'
      ]
    },
    {
      versao: 'v9.9',
      titulo: 'Botões que respondem e menos coisa na tela',
      novo: [
        'Ao salvar, anotar ou adicionar algo, o botão dá um pulso e fica verde por um instante, para você saber que gravou.',
        'A Ficha, as Novidades e as outras janelas crescem a partir do botão que você tocou. Atrás delas o fundo escurece e fica borrado. Abrindo pelo teclado, a janela aparece direto, sem animação.',
        'No fim da página a rolagem estica um pouco e volta.',
        'Salvar favorito, Copiar resultado, Cartão PNG e Copiar link foram para o botão Mais. Adicionar à lista e Encantar item continuam à vista.'
      ],
      alterado: [
        'Troca de aba e itens da lista aparecem na hora, sem animação, porque você usa isso o tempo todo.',
        'No celular, os botões de + e − e as caixinhas de marcar ficaram com área de toque maior.',
        'O ícone de Copiado e o do tema claro e escuro trocam com um leve desfoque.'
      ]
    },
    {
      versao: 'v9.8',
      titulo: 'Rendimento dos lotes e rolagem para o Discord',
      novo: [
        'Trabalho Braçal: role os d100 aqui ou digite o total da mesa.',
        'Munição, pólvora e bombinhas ganharam a linha Rendeu: digite o que saiu no 2d4 ou 1d4 do lote, ou role aqui. Na pólvora, Somar ao estoque joga as cargas na mochila, com Desfazer.',
        'Todo botão Rolar copia o resultado pronto para colar no Discord, com cada dado e o total (ex.: 🎲 Trabalho Braçal: 2d100 (61 + 18) = 79). O botão mostra Copiado por um instante.'
      ]
    },
    {
      versao: 'v9.7.1',
      titulo: 'Peso dos materiais leves',
      alterado: [
        'Mithral, Ébano, ossos, quitina e os outros materiais leves pesam metade, arredondado para baixo, como diz o livro. Uma arma de 1,5 kg passa a 0,5 kg, não 0,75.'
      ]
    },
    {
      versao: 'v9.7',
      titulo: 'Ramos iguais nas três, com Forragear e Herbolário',
      novo: [
        'Estoque dos 8 Ramos aberto, igual nas três calculadoras, com a Tabela dos 8 numa gaveta logo abaixo.',
        'Forragear: digite o d20 que tirou na mesa ou role no app, veja a cor e some 2 ramos no estoque, com Desfazer.',
        'Herbolário do dia: role a loja (cada lote é um d20 para a cor e um d4 para a quantidade) ou anote os lotes tirados na mesa. Comprei leva o lote para o estoque; o pagamento você lança na Carteira.'
      ],
      alterado: [
        'Pólvora de Luz nas armas: o texto dizia "1× por combate". Pelo livro (p. 159), quem falha no teste é que não pode ser cegado de novo no mesmo combate.'
      ]
    },
    {
      versao: 'v9.6.2',
      titulo: 'Ícone e instalação no celular',
      alterado: [
        'Agora dá para instalar no celular pelo Chrome (Instalar app), não só criar atalho. O app ganhou ícone próprio na tela inicial, na aba do navegador e no iPhone.'
      ]
    },
    {
      versao: 'v9.6.1',
      titulo: 'Ponte com o Cozinheiro sem perder a Economia da campanha',
      alterado: [
        'A Economia da campanha agora aceita qualquer valor de 0,5× a 2× (antes só 0,5, 1, 1,5 e 2). Um 1,2× vindo do Cozinheiro pela ponte chega como 1,2× em vez de virar 1×, e aparece no seletor como personalizado.',        'Cache offline atualizado para forjador-v9-6-1.'
      ]
    },
    {
      versao: 'v9.6',
      titulo: 'Modo Editor na Enciclopédia, Ficha de Efeitos no Arsenal e Guia visual',
      novo: [
        'Modo Editor por mesa: ligue na aba Mesas (dentro de Personagens e Mesas) para liberar um ícone de lápis em cada material da Enciclopédia. Dá para ajustar multiplicador, preço, dureza, CD ou acrescentar vantagens e desvantagens sem mudar o nome do livro, e restaurar ao padrão em um clique.',
        'Ficha de Efeitos nos cards do Arsenal: botão Efeitos / Ver efeitos com até 25 mil caracteres, títulos (# e ##), negrito, itálico, tópicos e modo leitura para itens longos de campanha.',
        'Caderno da Oficina com barra de formatação (negrito, itálico, títulos, listas, citações e quebra de linha), Enter automático em listas, Ctrl+B/Ctrl+I e botão Visualizar.',
        'Botão Guia no topo (e no Ctrl+K): tutorial com prints mostrando onde fica cada recurso e um botão para ir direto até ele.'
      ],
      alterado: [
        'Cache offline atualizado para forjador-v9-6.'
      ]
    },
    {
      versao: 'v9.5',
      titulo: 'Modo embutido para a Bancada Multiversal',
      novo: [
        'Modo Embutido (?embed=1): esconde cabeçalho longo e rodapé para a calculadora abrir limpa dentro de um iframe na Bancada Multiversal.',
        'Protocolo postMessage alinhado com o Cozinheiro (bancada:pronto, bancada:tema, bancada:abrir-aba e bancada:pedir-resumo) usando fonte bancada-forjador.'
      ],
      alterado: [
        'Cache offline atualizado para forjador-v9-5.'
      ]
    },
    {
      versao: 'v9.4',
      titulo: 'Impressão limpa, macros VTT e estatísticas da oficina',
      novo: [
        'Botão Imprimir / PDF na Ficha do personagem (e na paleta Ctrl+K): gera uma folha limpa em preto e branco com nome, saldo, Arsenal, estoque, lista pendente e últimas sessões do Diário, sem botões nem fundo escuro.',
        'Botões Macro Roll20 e Macro Foundry no Cartão PNG, copiando o cartão pronto para colar no chat da mesa virtual.',
        'Seção Estatísticas da Oficina dentro da Ficha com total de sessões, entradas e saídas de ouro, peso do Arsenal, estoque de matéria-prima, ramos, receitas descobertas e material mais estocado.'
      ],
      alterado: [
        'Cache offline atualizado para forjador-v9-4.'
      ]
    },
    {
      versao: 'v9.3',
      titulo: 'Ponte Bancada Multiversal e transferência entre personagens',
      novo: [
        'Ponte Bancada Multiversal dentro do Diagnóstico (ou pela paleta Ctrl+K): exporte um pacote bancada-pacote-v1 com Carteira (PO/PP/PC), Estoque dos 8 Ramos e Regras de Economia para levar ao Cozinheiro, ou importe um pacote/backup vindo do Cozinheiro somando ou substituindo, sempre com Desfazer.',
        'Transferência entre personagens em Personagens e Mesas: envie PO, ramos de Herbalismo ou um item do Arsenal do personagem ativo para outro personagem salvo no mesmo navegador, com histórico na Carteira e Desfazer.'
      ],
      alterado: [
        'Cache offline atualizado para forjador-v9-3.'
      ]
    },
    {
      versao: 'v9.2',
      titulo: 'Base pronta para a Bancada',
      novo: [
        'Os testes de ponta a ponta agora aceitam --only= para rodar blocos isolados (oficinas, backup, pwa, diagnostico, perfis, sessao, arsenal, paleta e mobile), acelerando as próximas entregas.'
      ],
      alterado: [
        'Diagnóstico coberto nos testes automatizados com checagem do medidor de espaço salvo no navegador (KB / 5 MB) e do ponto de recuperação.',
        'Cache offline do PWA atualizado para forjador-v9-2.'
      ]
    },
    {
      versao: 'v9.1',
      titulo: 'Abas mais enxutas',
      novo: [
        'Seletor de personagem novo: a placa mostra a inicial na cor do personagem, o nome e o nível, e abre um menu com cada personagem (nível, arquétipo e ouro), separado por mesa, mais Novo personagem e Gerenciar. Alt+P abre o menu e as setas andam por ele.',
        'As listas do dia a dia ganharam o mesmo menu: arquétipo, tier de cada material (com a cor do tier), raridade do item mágico, nível de transmutação, tipo de munição, estado e dureza no Arsenal, divisão de saque e aprimoramentos da Manutenção. Digitar uma letra pula para a opção que começa com ela.',
        'A moeda dos campos de preço e da Carteira virou três botões lado a lado, PO, PP e PC, sem abrir lista.',
        'Botão Ficha na barra do personagem (ou Alt+F), que já mostra o ouro da Carteira. Ele abre a Carteira, o Arsenal, a Manutenção Diária, o Caderno, a Economia de Ação e a Referência do nível, que antes se repetiam no fim das quatro abas.'
      ],
      alterado: [
        'Regras da Casa, Materiais Homebrew e Equipamentos Homebrew foram para a aba Mesas, em Personagens e Mesas, já que cada mesa guarda os seus. O selo "Regras da casa" no topo e a paleta Ctrl+K levam direto para lá.',
        'Na Forja, Comparar Materiais e Comparar Projetos viraram uma seção só, Comparar. Vantagens e Tempo de Produção só aparecem quando há material escolhido.',
        'No Herbalismo, o Estoque dos ramos, a Tabela dos 8 ramos e o texto de forrageamento ficaram juntos na seção Ramos.',
        'O aviso com Desfazer agora aparece por cima de qualquer janela aberta, então dá para desfazer um gasto feito dentro da Ficha.',
        'A Forja caiu de 13 para 4 seções embaixo do cálculo; Arcano ficou com 3, Bombas com 1 e Herbalismo com 2.'
      ]
    },
    {
      versao: 'v9.0',
      titulo: 'Personagens, Mesas e Campanha',
      novo: [
        'Vários personagens no mesmo navegador. O seletor no começo da barra do topo troca entre eles (ou Alt+P), e cada um guarda a própria Carteira, Lista, Estoques, Arsenal e Diário. Os personagens ficam agrupados em Mesas, e cada Mesa tem as próprias Regras da Casa e o próprio Homebrew.',
        'Backup v4: escolha exportar só o personagem, a mesa ou tudo. Na importação dá para trazer os personagens do arquivo como cópias, sem apagar os seus. O Pacote da Mesa leva só Regras da Casa e Homebrew para o resto do grupo, e o botão Link de cada personagem gera um endereço para abrir a ficha em outro aparelho.',
        'Modo Sessão: Iniciar sessão tira uma foto do personagem e Encerrar sessão mostra o que mudou (ouro, itens concluídos, materiais, pólvora, durabilidade, Trabalho Braçal e descansos), pronto para copiar no Discord. As sessões ficam no Diário de Campanha, com busca, filtro e exportação .md.',
        'A Durabilidade virou o Arsenal: cada item diz se está equipado, na mochila ou guardado, com peso, origem e carga pela Força (Força × 7,5 kg). Também dá para sintonizar, gerar o Cartão PNG e vender pelo preço da Forja direto do card.',
        'Na Lista: Planejar dias distribui as horas pelos dias de folga e avisa quando falta ouro ou estoque, e Orçamento monta o preço para um cliente com margem, sinal e prazo, em texto ou recibo PNG.',
        'Forja mais esperta: a Enciclopédia mostra quanto cada material custaria no item montado e filtra pelo que cabe na Carteira ou já está no Estoque. O Comparar Projetos (A vs B) põe dois itens inteiros lado a lado.',
        'Ctrl+K (ou a lupa no topo) abre a paleta de comandos, ? mostra os atalhos, e o Cartão PNG do personagem resume nível, ouro, equipamento e a última sessão numa imagem para o Discord.'
      ],
      alterado: [
        'Descanso longo agora diz o nome dos itens cujo aprimoramento venceu e, com uma sessão aberta, anota o descanso nela.',
        'Concluir um item forjado na Lista manda ele para a mochila do Arsenal, já com o peso.',
        'Com duas abas abertas, se a outra trocar de personagem esta congela e pede para recarregar, sem misturar os dados.',
        'Seus dados antigos continuam onde estavam: o personagem que você já tinha virou o primeiro da lista, e backups v1 a v3 ainda abrem normalmente.'
      ]
    },
    {
      versao: 'v8.9',
      titulo: 'Ponte para a v9.0: Diagnóstico, Ponto de Recuperação, Backup v3 com checksum e Nome do Personagem',
      novo: [
        'Botão "diagnóstico" no rodapé abre o painel de Saúde dos Dados: barra de uso do armazenamento por bloco (KB / 5 MB), contador de erros da sessão, simulador de prontidão para os múltiplos perfis da v9.0, botão "Verificar e reparar dados", botão "Limpar só a sessão" (mantendo ficha, carteira, estoques, receitas e homebrew) e cópia de relatório técnico.',
        'Ponto de Recuperação automático: antes de qualquer ação destrutiva (Restaurar padrão, Importar backup em modo Substituir, Reparar ou Limpar sessão), a calculadora salva um snapshot interno que pode ser restaurado em 1 clique mesmo depois de fechar a aba.',
        'Campo "Personagem" na barra do topo (ex.: Jordan, Tharion): preenche automaticamente o cabeçalho do Resumo p/ Mestre, o título da Ficha da Oficina (.md) e a assinatura padrão do Cartão PNG. Na v9.0 ele vira o nome do Perfil 1.',
        'Backup .json v3 com checksum de integridade (mostra "Integridade verificada" na importação), metadados do perfil, e continua abrindo os backups v1 e v2.'
      ],
      alterado: [
        'Digitação mais leve em celulares com debounce no salvamento do Caderno da Oficina e na atualização da prévia 2× HD do Cartão PNG.',
        'Auditoria mobile em 390 px automatizada nas 4 oficinas, cache offline atualizado para forjador-v8-9 e suíte ampliada para 67 testes unitários e 10 fluxos E2E.'
      ]
    },
    {
      versao: 'v8.8',
      titulo: 'Cartão PNG 2× HD personalizado, Regras da Casa, CSV, Ficha .md e melhorias de Homebrew',
      novo: [
        'Cartão PNG 2× HD com 10 ícones vetoriais desenhados à mão (Espada, Machado, Arco, Armadura, Escudo, Cajado, Anel, Bomba, Poção e Lira) com detecção automática, 6 cores de destaque personalizadas (Ouro, Rubi, Esmeralda, Safira, Ametista e Obsidiana), botão "Copiar imagem" direto para colar no Discord/WhatsApp e botão "JSON (VTT)" para Foundry/Roll20.',
        'Bloco de Regras da Casa (100% igual ao Guia por padrão): ajuste horas de trabalho por dia (4h–12h), desconto do talento Artesão (0–50%), investimento de Trabalho Braçal, multiplicador de economia da campanha (0,5× a 2×) e limite de Sintonização, com selo discreto no topo quando ativo e botão para voltar ao padrão com Desfazer.',
        'Novas exportações: botão "CSV" na Lista da sessão (com acentos prontos para Excel e Google Sheets) e botão "exportar ficha (.md)" no rodapé juntando toda a oficina para guardar no Obsidian ou Notion.',
        'Materiais Homebrew agora têm campo de Desvantagens, botão "Duplicar" (também em Equipamentos Homebrew) e busca rápida a partir de 3 materiais salvos.'
      ],
      alterado: [
        'Subtítulos longos no Cartão PNG agora quebram linha automaticamente sem estourar a borda (testado com combinações Excalibur de 6 materiais), e as notas extras aparecem em itálico separadas das desvantagens.',
        'Regras da Casa e novas preferências do Cartão entram no Backup .json v2 e sincronizam entre abas; cache offline atualizado para forjador-v8-8.'
      ]
    },
    {
      versao: 'v8.7',
      titulo: 'Trabalho Braçal na Carteira, Óleo 7d automático, Sintonização e Caderno da Oficina',
      novo: [
        'Bloco de Trabalho Braçal (p. 126) dentro da Carteira a partir do 2º nível: mostra o dado do seu nível (1d100 a 5d100 para você rolar na mesa), calcula o lucro/prejuízo líquido sobre os 25 PO investidos, lança na Carteira e já marca o uso em Economia de Ação (com Desfazer).',
        'Caderno da Oficina e Campanha nas 4 abas: anotações livres com salvamento automático + checklist de lembretes rápidos da mesa, copiado junto no botão Copiar notas.',
        'Botão "Óleo (7d)" em cada equipamento de Durabilidade dos Itens: aplica proteção de Óleo de Linhaça (p. 149) e o botão "Descanso longo (+1d)" agora desconta 1 dia automaticamente, avisando quando algum item perde a proteção.',
        'Rastreador de Itens Mágicos Sintonizados em Arcano & Alquimia, acompanhando o limite oficial de 3 slots (subindo para 4 no 10º nível com Perito em Itens Mágicos, p. 129).'
      ],
      alterado: [
        'Todos os novos blocos entram no Backup .json v2 (com Mesclar), sincronizam entre abas abertas e aparecem no Resumo p/ Mestre.',
        'Cache offline atualizado para forjador-v8-7 e suíte ampliada para 59 testes unitários.'
      ]
    },
    {
      versao: 'v8.6.1',
      titulo: 'Varredura de bugs no celular, Arcano e integridade interna',
      novo: [
        'Novo teste automático de integridade que barra IDs duplicados e referências órfãs de DOM antes de qualquer atualização.'
      ],
      alterado: [
        'Consertei o estouro horizontal de 25 px no celular quando a Lista da sessão tinha itens com os botões novos (agora os botões quebram linha certinho).',
        'No celular (até 640 px), a barra das 4 oficinas voltou ao fluxo normal para não comer 120 px de tela ao rolar; no tablet e no PC ela continua fixa no topo.',
        'Em Arcano & Alquimia, os atalhos de custo mágico agora só aparecem quando a raridade está em Personalizado (não permitem mais alterar um campo travado).',
        'Removi referências órfãs antigas no código, passei as últimas gravações diretas para safeStorageSet e atualizei o cache offline para forjador-v8-6-1.'
      ]
    },
    {
      versao: 'v8.6',
      titulo: 'Qualidade de vida na mesa nas 4 abas, Resumo p/ Mestre e Carteira rápida',
      novo: [
        'Botão "Resumo p/ Mestre" na barra do topo para copiar em 1 clique um relatório completo da sessão pronto para o Discord (nível, Carteira, Lista, Estoque, Manutenção, Durabilidade, Pólvora, Ramos e Receitas).',
        'Na Carteira: atalhos de saque/gasto (+10, +25, +50, +100, −5 e −10 PO), botão "Dividir saque" (÷2 a ÷6 jogadores) e botão "Converter troco" (junta PP e PC acumulados), todos com Desfazer.',
        'Atalhos de mesa nas 4 abas: presets de PDE e "Salvar favorito" direto no resultado (Forja); "Inverter ⇄" em Transmutação e presets de custo mágico (Arcano); "Copiar ficha tática" e chip 2× (Bombas); atalhos de 1 clique para Óleo de Linhaça, Cura Menor, Cura Maior, Antitoxina e Pomada (Herbalismo).',
        'Atalhos de teclado (teclas 1 a 4 trocam de oficina; Alt+C abre Carteira; Alt+L vai à Lista; Alt+E abre Enciclopédia; Alt+R copia Resumo p/ Mestre).'
      ],
      alterado: [
        'A barra das 4 oficinas agora acompanha o topo da tela ao rolar, para trocar de aba em 1 clique sem precisar subir a página.',
        'Cache offline atualizado para forjador-v8-6 e suíte ampliada para 54 testes unitários.'
      ]
    },
    {
      versao: 'v8.5.1',
      titulo: 'Receitas em Arcano, Manutenção nas 4 abas e atalhos em Bombas e Herbalismo',
      novo: [
        'No Estoque dos 8 Ramos (Herbalismo), entraram os filtros Todos (8), Na mochila e Faltam p/ Lista para ver na hora o que você tem ou precisa comprar.',
        'No Estoque de Pólvora (Bombas), entraram o atalho +5 cargas e o botão zerar (com Desfazer).'
      ],
      alterado: [
        'Receitas Descobertas agora também aparece na aba Arcano & Alquimia (junto com Itens Mágicos e Transmutação).',
        'Manutenção Diária no Grupo agora aparece nas 4 abas (respeitando o 3º nível quando a Progressão está ligada).',
        'Cache offline atualizado para forjador-v8-5-1.'
      ]
    },
    {
      versao: 'v8.5',
      titulo: 'Conclusão integrada na Lista, Cartão direto dos Favoritos e pontes entre blocos',
      novo: [
        'Botões "Concluir" (por item) e "Concluir pendentes" (em lote) na Lista da sessão: marcam o item como pronto já aplicando Carteira, abatendo quilos no Estoque de Matéria-Prima, descontando ramos no Herbalismo, somando/abatendo cargas no Estoque de Pólvora e registrando peças da Forja em Durabilidade, tudo com um único Desfazer.',
        'Botão "Cartão" direto nos cards da Lista da sessão e de Projetos Favoritos para gerar o Cartão PNG 2× HD sem perder a conta aberta na calculadora, além do atalho "+ Lista" nos Favoritos.',
        'Em Durabilidade dos Itens, peças que chegam a Quebrado mostram "Consertar na Forja" (abrindo direto no modo Consertar quebrado) e cada item tem "+ Manut." para enviar à Manutenção Diária.',
        'Na Enciclopédia de Materiais, itens que você já tem no Estoque mostram a tag "Mochila: X kg" e ganharam o botão "+ Comparar" para montar o Comparador Lado a Lado sem sair do catálogo.'
      ],
      alterado: [
        'O rodapé da Lista da sessão avisa quando o saldo atual da Carteira não cobre os itens pendentes.',
        'Cache offline atualizado para forjador-v8-5 e suíte ampliada para 52 testes unitários.'
      ]
    },
    {
      versao: 'v8.4',
      titulo: 'Anotações em receitas raras, resumo na Carteira e buscas em Durabilidade e Manutenção',
      novo: [
        'Em Receitas Descobertas, cada material Tier A ou S marcado agora tem um campo próprio para anotar onde você encontrou a receita, além dos filtros Todas, Descobertas e Faltam. A observação também aparece no card do material na Enciclopédia e vai salva no Backup .json.',
        'Na Carteira, o histórico agora guarda até 20 movimentações com filtros de Tudo, Entradas (+) e Saídas (−), busca por motivo e linha de resumo mostrando entradas, saídas e saldo líquido.',
        'Em Durabilidade dos Itens, entraram busca por nome, filtros Todos, Desgastados e Quebrados e o botão "Reparar todos" (com Desfazer) para restaurar tudo de uma vez.',
        'Em Manutenção Diária no Grupo, entraram campo de busca (por item, dono ou aprimoramento) e o atalho "Usar item da Forja" para puxar o nome da peça sem redigitar.'
      ],
      alterado: [
        'Cache offline atualizado para forjador-v8-4 e suíte ampliada para 49 testes unitários.'
      ]
    },
    {
      versao: 'v8.3',
      titulo: 'Backup seletivo com Mesclar e Desfazer, links blindados e PWA offline testado',
      novo: [
        'Ao importar um Backup .json, abre uma prévia com a data, a versão e caixinhas para escolher quais blocos trazer, com opção de Mesclar sem apagar o que você já tem, Substituir e Desfazer logo após aplicar.',
        'O rodapé agora mostra a data do último backup exportado, e o arquivo sai datado (calculadora-forjador-backup-AAAA-MM-DD.json) levando também as preferências do Cartão PNG.',
        'Sincronia automática entre abas abertas no mesmo navegador e aviso discreto se o navegador ficar sem espaço ou sem internet.'
      ],
      alterado: [
        'Links compartilhados (?s= e ?l=) agora avisam quando vêm cortados ou corrompidos; abrir um link de receita oferece "Voltar à minha conta" e abrir um link de lista soma os itens à sua lista atual com Desfazer.',
        'Consertei a cópia da Lista da sessão para Discord, que estava saindo com 0 PO nos itens.',
        'Cache offline atualizado para forjador-v8-3 com pré-cache do manifest, checagem de atualização ao voltar para a aba e cobertura de 47 testes unitários + 8 fluxos E2E (incluindo recarga offline).'
      ]
    },
    {
      versao: 'v8.2',
      titulo: 'Acabamento no celular, foco por teclado e Enciclopédia mais prática',
      novo: [
        'Botão "Limpar filtros" na Enciclopédia de Materiais, aparecendo sempre que há busca ou filtro ligado para zerar tudo em um toque.',
        'Entradas e saídas no histórico da Carteira agora aparecem em verde e vermelho para bater o olho e saber o que entrou ou saiu.'
      ],
      alterado: [
        'No celular, os botões de passo do Estoque (−1 / −0,5 / +0,5 / +1 kg), os círculos de uso por descanso, as receitas descobertas e os botões de apagar ficaram maiores para acertar com o polegar.',
        'Os campos PO, PP e PC da Carteira agora ficam lado a lado em 3 colunas no celular em vez de empilhar, e o aviso de atualização sobe acima da barra inferior para não cobrir o resumo.',
        'No Cartão PNG em telas pequenas, o preview da carta sobe para o topo logo acima dos controles de tema e efeito.',
        'Navegação por teclado e micro-interações revisadas: foco automático na busca ao abrir a Enciclopédia, retorno de foco ao fechar os modais, contorno visível padronizado, resposta ao toque nos botões e suporte completo a reduzir movimento.',
        'Cache offline atualizado para forjador-v8-2.'
      ]
    },
    {
      versao: 'v8.1',
      titulo: 'Organização interna dos módulos e mais testes',
      novo: [
        'As regras de Carteira, Durabilidade e Estoque de Matéria-Prima ganharam camada própria e testes unitários (agora são 42 testes rodando no Node).',
        'Suíte ponta a ponta no navegador (tests/e2e.js) conferindo Enciclopédia, Receitas Descobertas, Forjar + Pagar, Carteira, Durabilidade, Descanso Longo, Cartão PNG e Herbalismo.'
      ],
      alterado: [
        'Dividi o antigo init.js (de mais de 2.300 linhas) em módulos menores: homebrew.js, inventario.js, sessao.js, backup.js e init.js. Nada muda na tela, mas fica bem mais fácil manter e evoluir o projeto.',
        'Cache offline atualizado para forjador-v8-1.'
      ]
    },
    {
      versao: 'v8.0',
      titulo: 'Cartão de Item (PNG e Markdown), Enciclopédia, Receitas Descobertas e aviso de atualização',
      novo: [
        'Botão "Cartão PNG" no painel de resultado para gerar uma carta do item em alta resolução. Dá para escolher entre 6 visuais (Forja, Arcano, Bombas, Herbalismo, Pergaminho e Carta Mítica), ligar ou desligar os efeitos de fundo de cada modo, baixar o .png ou copiar em Markdown para Discord e Obsidian/VTT.',
        'Botão "Explorar catálogo" na Forja para filtrar os 69 materiais do Guia (e seus Homebrew) por função, tier, categoria, peso leve (÷2), Material Vivo, indestrutível (∞) e receitas conhecidas. Clicou em "Usar na Forja", ele já entra no item.',
        'Bloco de Receitas Descobertas (p. 128) para marcar quais materiais Tier A e S o personagem já achou na campanha e anotar diagramas de itens mágicos, tudo salvo no Backup .json.',
        'Manifest próprio de PWA e aviso na tela quando sai atualização no site, com botão para atualizar na hora que você quiser.'
      ],
      alterado: [
        'Consertei o preço de venda quando "Já tenho os materiais" está ligado na Forja, no Comparador e em Bombas: agora a venda usa o valor de referência + margem de lucro e não zera mais.',
        'O Cartão do Item filtra as propriedades pelo tipo de equipamento, então arma não mostra mais texto de armadura ou escudo.',
        'Cache offline atualizado para forjador-v8-0 sem recarregar a página no meio da conta.'
      ]
    },
    {
      versao: 'v7.6',
      titulo: 'Usos por descanso, Durabilidade, compra de ramos e Forjar + Pagar',
      novo: [
        'Caixinhas de usos por Descanso Longo dentro de Economia de Ação (Trabalho Braçal, Aprimoramento Meticuloso e espaços de magia da Forja Arcana do 1º ao 4º círculo). O botão "Descanso longo (+1d)" zera tudo com opção de Desfazer.',
        'Bloco de Durabilidade dos Itens (p. 172–173) para acompanhar o desgaste de armas e armaduras de d100 até Quebrado, com botão para puxar o item direto da Forja.',
        'Na Lista de Compras de Herbalismo, entrou o botão "Comprar pela Carteira" para pagar o que falta e somar os ramos no estoque de uma vez.',
        'No Estoque de Matéria-Prima, "Forjar + Pagar" desconta os quilos da mochila e o ouro da Carteira juntos, também com Desfazer.'
      ],
      alterado: [
        'O Backup .json agora guarda os itens de Durabilidade e os usos marcados por descanso.'
      ]
    },
    {
      versao: 'v7.5',
      titulo: 'Carteira de moedas, forja direta do estoque e abas reorganizadas',
      novo: [
        'Carteira em PO, PP e PC disponível nas 4 abas: edite as moedas direto, anote ganhos e gastos (com histórico das últimas 8 movimentações), pague o item atual, receba vendas e quite a Lista pendente. Tudo entra no Backup .json e tem Desfazer.',
        'Cada card do Estoque de Matéria-Prima ganhou botões −1, −0,5, +0,5 e +1 kg. O botão "Forjar item atual" calcula o peso final (já contando Estrutura Leve e o dobro em O Melhor dos Melhores) e abate direto da mochila.',
        'A busca do Estoque de Matéria-Prima passou a agrupar por categoria e tier, com selos coloridos nos cards e filtro por nome, tier, categoria ou nota.'
      ],
      alterado: [
        'Reorganizei a ordem dos blocos nas 4 abas: uso diário (Lista, Favoritos, Carteira, Estoque e Manutenção) em cima; referências e cadastros Homebrew no final.',
        'Economia de Ação e Referência Rápida agora aparecem em todas as 4 abas, e os dados táticos de Bombas ficaram reunidos numa barra só.'
      ]
    },
    {
      versao: 'v7.4',
      titulo: 'Atalhos nas 4 oficinas e ajustes na Progressão',
      novo: [
        'Botão "Encantar item →" na Forja para levar o equipamento direto para Arcano & Alquimia, mais filtro de busca nos Projetos Favoritos.',
        'Aviso automático em Arcano & Alquimia quando falta StarWood (Raro), StarStone (Muito Raro) ou StarMetal (Lendário) no item da Forja.',
        'Resumo tático em Bombas (CD de detonação, alcance, raio e pólvora) e contador de cargas de pólvora na mochila, salvo no Backup .json.',
        'Botão "Copiar lista de compras" no Herbalismo e destaque na Tabela dos 8 Ramos para as cores usadas pela receita aberta.',
        'Botão "Discord" na Lista da sessão para copiar o texto já formatado com negrito e marcadores.'
      ],
      alterado: [
        'Ajustei a Progressão para esconder o que ainda não foi liberado: Arquétipo, Manutenção Diária e "Descanso longo (+1d)" só do 3º nível em diante; "Energia de item desencantado" só na Forja Arcana (3º+); Transmutação só para quem tem a habilidade; menção a Prodígio só a partir do 2º nível.',
        'Os Projetos Favoritos passaram a marcar itens da aba Arcano com etiqueta própria.'
      ]
    },
    {
      versao: 'v7.3',
      titulo: 'Ondas de choque na aba Bombas',
      novo: [
        'As explosões de fundo da aba Bombas ganharam anéis de onda de choque nos clarões maiores e uma micro-onda rápida cada vez que um grão de pólvora acende.'
      ],
      alterado: [
        'A fumaça e os grãos originais continuam lá, agora acompanhados das ondas de choque.'
      ]
    },
    {
      versao: 'v7.2',
      titulo: 'Janela de novidades e acertos visuais',
      novo: [
        'Entrou a janela "O que tem de novo" no topo e no rodapé, com o histórico de versões dividido entre novidades e alterações.',
        'Ponto de aviso no botão de novidades que some assim que você abre.'
      ],
      alterado: [
        'A aba ativa no celular voltou a ficar bem destacada nas 4 oficinas.',
        'O texto "Adicionado" no botão "+ Adicionar à lista" ficou legível sobre o fundo verde.',
        'O Estoque dos 8 Ramos ganhou mais folga entre o nome da cor e os botões.',
        'Tirei divisores sobrando na barra do topo quando a tela quebra linha no celular e alinhei os contadores à direita nos blocos recolhíveis.'
      ]
    },
    {
      versao: 'v7.1',
      titulo: 'Partículas arcanas e ferramentas de mesa',
      novo: [
        'Fundo animado próprio para Arcano & Alquimia: nuvens de éter, micro-cristais lapidados e estrelas de 4 pontas quando o Modo Arcano está ligado.',
        'Suporte a Talentos de Arquétipo (Arquétipo Extra, p. 211, e Arquétipo Duplo, p. 214) para liberar recursos de um segundo arquétipo.',
        'Cadastro de Equipamentos Homebrew (armas, armaduras e escudos da mesa) integrado à Forja e ao backup.',
        'Bloco de Economia de Ação listando o que seu nível e arquétipo fazem em combate e no descanso.'
      ],
      alterado: [
        'Transmutação do Alquimista agora aceita PDE avulso fora dos itens da Forja.',
        'Cada linha da Lista da sessão ganhou botões "Abrir" e "Copiar".',
        'O Comparador de materiais passou a mostrar as vantagens de cada material lado a lado.',
        'Todas as buscas abrem a lista inteira quando você clica no campo vazio.'
      ]
    },
    {
      versao: 'v7.0',
      titulo: 'Aba Arcano & Alquimia, Progressão e Manutenção do Grupo',
      novo: [
        'Quarta aba "Arcano & Alquimia" com encantamento de Itens Mágicos (p. 169), barra de Conjuração da Forja Arcana (CD e ataque) e Transmutação do Alquimista (p. 130–131).',
        'Modo Progressão no topo com Nível (1–20), Arquétipo e BP automático para mostrar só o que o personagem já tem.',
        'Manutenção Diária no Grupo (Aprimoramento Meticuloso, p. 126–127) para anotar os buffs de 24h nos itens dos aliados.',
        'Botão "Descanso longo (+1d)" para avançar o dia na oficina.'
      ],
      alterado: [
        'As oficinas viraram 4 abas no topo (em grade 2×2 no celular).',
        'Com a Progressão ligada, habilidades de nível alto não entram na conta antes da hora.'
      ]
    },
    {
      versao: 'v6.3',
      titulo: 'Estoque de ramos, Downtime, Favoritos e Homebrew',
      novo: [
        'Estoque dos 8 Ramos no Herbalismo com a opção "Do estoque" e Lista de Compras automática para o que está pendente na Lista da sessão.',
        'Projetos Favoritos para guardar receitas que você usa sempre e carregar de volta sem trabalho.',
        'Materiais Homebrew com cadastro, edição e uso direto na busca e na Forja.',
        'Botões de Downtime (+4h, +8h e +12h) na Lista da sessão, tabela de referência dos 20 níveis e Backup em arquivo .json.'
      ],
      alterado: [
        'Rodapé reorganizado com exportar e importar backup ao lado de restaurar padrão.'
      ]
    },
    {
      versao: 'v6.2',
      titulo: 'Base compartilhada com o Cozinheiro',
      novo: [
        'Separei moedas, busca, tema, controles e links numa base comum para reaproveitar na Calculadora do Cozinheiro.'
      ],
      alterado: [
        'O núcleo compartilhado deixou de depender de código da Forja e ganhou teste próprio.'
      ]
    },
    {
      versao: 'v6.1',
      titulo: 'Moedas em PO, PP e PC',
      novo: [
        'Seletor de PO, PP e PC nos campos de preço e troco quebrado em moedas de D&D.'
      ],
      alterado: [
        'Arredondamento até a peça de cobre (sem electro nem platina) e piso mínimo de 1 PC.'
      ]
    },
    {
      versao: 'v6.0',
      titulo: 'Regras separadas e busca por teclado',
      novo: [
        'Tirei as fórmulas da tela e coloquei numa camada própria de regras, coberta por testes automatizados.'
      ],
      alterado: [
        'Acertei a busca sem acento, o tratamento de PDE negativo ou fracionário e a navegação por teclado nos controles.'
      ]
    },
    {
      versao: 'v5.0',
      titulo: 'Peso em kg, lucro líquido e revisão das 3 oficinas',
      novo: [
        'Peso em kg de todos os equipamentos do Guia (já ajustando Mithral, Quitina e Estrutura Leve) somado na Lista da sessão.',
        'Lucro líquido na venda, colinha de dureza, atalhos de busca e envio da Lista da sessão por link.',
        'Botão para limpar só os itens já marcados como feitos na Lista da sessão.'
      ],
      alterado: [
        'Vantagens, desvantagens e modificações agora filtram pelo tipo de item escolhido.',
        'Pólvoras separam efeito de arma de fogo e de bomba, e saíram os roladores automáticos do Herbalismo.',
        'Acertos de contraste no tema escuro e acabamento no celular.'
      ]
    },
    {
      versao: 'v4.0',
      titulo: 'Abas de Bombas e Herbalismo e Comparador de Materiais',
      novo: [
        'Aba Bombas & Munições com as 16 bombas e bombinhas (p. 216–220), munições e 11 pólvoras do Guia.',
        'Aba Herbalismo & Poções com as 23 receitas herbáceas e a tabela dos 8 ramos (p. 148–150).',
        'Comparador de até 3 materiais lado a lado no mesmo item.',
        'Link compartilhável de receita, quantidade e marcação de feito na Lista da sessão.'
      ],
      alterado: [
        'Cada aba ganhou cor própria e animação de fundo (brasas na Forja, fumaça com pólvora em Bombas e folhas no Herbalismo).'
      ]
    },
    {
      versao: 'v3.0',
      titulo: 'Transições suaves e melhorias no celular',
      novo: [
        'Pílula deslizante nos seletores e abertura suave nas gavetas e na lista.'
      ],
      alterado: [
        'Moedas e selos de tier (D a S) redesenhados.',
        'Botões mais fáceis de tocar e barra do topo ajustada para telas pequenas.'
      ]
    },
    {
      versao: 'v2.0',
      titulo: 'Livro completo, Lista da sessão e modo offline',
      novo: [
        'Todos os materiais do livro completo, equipamentos que faltavam (Boleadeira, Rede e focos) e as 8 modificações de munição (p. 160).',
        'Modo Conserto, Criações Automáticas e Excalibur (20º nível).',
        'Lista da sessão, botão "Copiar resultado", painéis "Como funciona?" e uso sem internet.'
      ],
      alterado: [
        'Opções incompatíveis travadas conforme o tipo de item e preços exibidos em PO, PP e PC.'
      ]
    },
    {
      versao: 'v1.0',
      titulo: 'Primeira versão da Calculadora do Forjador',
      novo: [
        'Cálculo de forja do Guia de Xyleff Sualky com até 4 materiais e desconto do talento Artesão (−20% ou −36%).',
        'Recibo passo a passo, comparativo contra ferreiro comum e barra fixa de custo no celular.',
        'Tema claro e escuro em onda, brasas opcionais no fundo e "Desfazer" ao restaurar padrão.'
      ],
      alterado: []
    }
  ];
