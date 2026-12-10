  // Guia visual interativo com prints das funcionalidades da Oficina do Forjador
  var TUT_PASSOS = [
    {
      curto: '1. Oficinas',
      titulo: 'As 4 oficinas no topo',
      onde: 'Abas do topo: Forja, Arcano & Alquimia, Bombas e Herbalismo',
      img: './assets/tutorial/01-oficinas.jpg',
      alt: 'Tela inicial da Oficina do Forjador com as 4 abas e cálculo de item',
      texto: 'Troque entre Forja, Arcano & Alquimia, Bombas e Herbalismo pelas abas no topo (ou pelas teclas 1 a 4). Escolha o item e o material para ver o custo, o tempo de trabalho, as vantagens e gerar o Cartão PNG pro Discord.',
      acaoLabel: 'Ir para a Forja',
      acao: function () { if (typeof setOficina === 'function') setOficina('forja'); }
    },
    {
      curto: '2. Personagens',
      titulo: 'Vários personagens na mesma conta',
      onde: 'Barra do personagem -> clique no nome (Alt+P)',
      img: './assets/tutorial/02-personagens.jpg',
      alt: 'Janela Personagens e Mesas mostrando a aba Personagens',
      texto: 'Cada personagem tem a própria Carteira, Arsenal, Estoques, Caderno e Lista. Clique no nome lá em cima (ou aperte Alt+P) para criar perfis novos, duplicar, passar ouro ou itens de um para o outro e trocar de mesa.',
      acaoLabel: 'Abrir Personagens',
      acao: function () { if (typeof abrirPerfisDialog === 'function') abrirPerfisDialog('personagens'); }
    },
    {
      curto: '3. Mesas & Editor',
      titulo: 'Regras da Casa, Homebrew e Modo Editor',
      onde: 'Personagens e Mesas (Alt+P) -> aba Mesas -> ligar Modo Editor',
      img: './assets/tutorial/03-mesas-editor.jpg',
      alt: 'Aba Mesas com o botão do Modo Editor ligado e a Enciclopédia com ícone de lápis',
      texto: 'Tudo que pertence à campanha fica na aba Mesas: Regras da Casa, Homebrew e o botão do Modo Editor. Quando você liga o Modo Editor, aparece um lápis em cada material da Enciclopédia para mudar preço, dureza ou acrescentar efeitos da mesa. Se apagar a edição, volta pro padrão do livro.',
      acaoLabel: 'Abrir Mesas e Modo Editor',
      acao: function () {
        if (typeof abrirPerfisDialog === 'function') abrirPerfisDialog('mesas');
        var det = document.getElementById('editor-catalogo-details');
        if (det) det.open = true;
      }
    },
    {
      curto: '4. Ficha & Carteira',
      titulo: 'Ficha do personagem e Carteira',
      onde: 'Barra do personagem -> botão Ficha (Alt+F)',
      img: './assets/tutorial/04-ficha-carteira.jpg',
      alt: 'Janela Ficha do Personagem com Carteira, Arsenal e seções',
      texto: 'O botão Ficha já mostra quanto ouro você tem na mão. Lá dentro ficam a Carteira em PO, PP e PC (com histórico e Desfazer), divisão de saque, Manutenção Diária, impressão limpa em PDF e a tabela dos 20 níveis.',
      acaoLabel: 'Abrir Ficha',
      acao: function () { if (typeof abrirFicha === 'function') abrirFicha(); }
    },
    {
      curto: '5. Arsenal',
      titulo: 'Arsenal e onde ficam os efeitos dos itens',
      onde: 'Ficha (Alt+F) -> Arsenal do Personagem -> botão Efeitos / Ver efeitos',
      img: './assets/tutorial/05-arsenal-card.jpg',
      alt: 'Card da arma Miragem no Arsenal destacando o botão Ver efeitos',
      texto: 'No Arsenal você marca o que está equipado, na mochila ou guardado (já somando o peso pela Força), controla durabilidade, Óleo de Linhaça e venda. O botão Efeitos em cada card abre a ficha completa daquele item.',
      acaoLabel: 'Abrir Arsenal',
      acao: function () {
        if (typeof abrirFicha === 'function') abrirFicha();
        var det = document.getElementById('durabilidade-details');
        if (det) { det.open = true; det.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
      }
    },
    {
      curto: '6. Ficha de Efeitos',
      titulo: 'Efeitos longos de campanha (até 25 mil caracteres)',
      onde: 'Arsenal -> botão Efeitos / Ver efeitos no card do item',
      img: './assets/tutorial/06-arsenal-efeitos.jpg',
      alt: 'Janela Ficha de Efeitos da arma Miragem formatada com títulos e tópicos',
      texto: 'Feita para itens cheios de encantamentos e regras próprias: aceita até 25 mil caracteres com títulos (# e ##), negrito, itálico, tópicos e quebras de linha. Se o item já tiver texto salvo, ela abre direto no modo de leitura pra facilitar no combate.',
      acaoLabel: 'Abrir Arsenal',
      acao: function () {
        if (typeof abrirFicha === 'function') abrirFicha();
        var det = document.getElementById('durabilidade-details');
        if (det) { det.open = true; det.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
      }
    },
    {
      curto: '7. Caderno',
      titulo: 'Caderno com formatação e lembretes',
      onde: 'Ficha (Alt+F) -> Caderno da Oficina e Campanha',
      img: './assets/tutorial/07-caderno.jpg',
      alt: 'Caderno da Oficina com barra de formatação e pré-visualização',
      texto: 'Anote NPCs, preços e pistas usando a barrinha de formatação (ou Ctrl+B, Ctrl+I e Enter pra continuar listas). Dá para alternar para Visualizar e ler tudo limpo, ou clicar em Copiar notas e mandar direto no Discord.',
      acaoLabel: 'Abrir Caderno',
      acao: function () {
        if (typeof abrirFicha === 'function') abrirFicha();
        var det = document.getElementById('notas-oficina-details');
        if (det) { det.open = true; det.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
      }
    },
    {
      curto: '8. Sessão & Diário',
      titulo: 'Modo Sessão e Diário de Campanha',
      onde: 'Barra do personagem -> Iniciar sessão / Diário',
      img: './assets/tutorial/08-sessao-diario.jpg',
      alt: 'Janela Diário de Campanha com registro das sessões',
      texto: 'Clique em Iniciar sessão quando o jogo começar e Encerrar sessão no fim. O site compara quanto ouro entrou e saiu, o que ficou pronto e o que gastou de material, guardando o resumo no Diário pronto pro Discord.',
      acaoLabel: 'Abrir Diário',
      acao: function () { var b = document.getElementById('forj-diario-btn'); if (b) b.click(); }
    },
    {
      curto: '9. Busca & Backup',
      titulo: 'Busca rápida (Ctrl+K) e Backup .json',
      onde: 'Lupa no canto superior direito (Ctrl+K) e rodapé',
      img: './assets/tutorial/09-paleta-backup.jpg',
      alt: 'Paleta de comandos Ctrl+K aberta no topo da página',
      texto: 'Esqueceu onde fica alguma tela? Aperte Ctrl+K (ou clique na lupa lá em cima) e digite o que precisa. Para passar seus dados do PC pro celular ou trocar ouro e ramos com o Cozinheiro, use Backup e Diagnóstico no rodapé.',
      acaoLabel: 'Abrir Busca (Ctrl+K)',
      acao: function () { var b = document.getElementById('paleta-btn'); if (b) b.click(); }
    }
  ];

  var tutBtn = document.getElementById('tutorial-btn');
  var tutDlg = document.getElementById('tutorial-dialog');
  var tutClose = document.getElementById('tutorial-close');
  var tutNav = document.getElementById('tut-nav');
  var tutStepLbl = document.getElementById('tut-step-lbl');
  var tutTitleEl = document.getElementById('tut-step-title');
  var tutOndeEl = document.getElementById('tut-onde');
  var tutImgWrap = document.getElementById('tut-img-wrap');
  var tutImgEl = document.getElementById('tut-img');
  var tutImgFallback = document.getElementById('tut-img-fallback');
  var tutTextoEl = document.getElementById('tut-texto');
  var tutPrevBtn = document.getElementById('tut-prev-btn');
  var tutNextBtn = document.getElementById('tut-next-btn');
  var tutGoBtn = document.getElementById('tut-go-btn');
  var tutIdx = 0;

  function renderTutorialPasso(i) {
    tutIdx = Math.max(0, Math.min(TUT_PASSOS.length - 1, i));
    var p = TUT_PASSOS[tutIdx];
    if (tutStepLbl) tutStepLbl.textContent = (tutIdx + 1) + ' de ' + TUT_PASSOS.length;
    if (tutTitleEl) tutTitleEl.textContent = p.titulo;
    if (tutOndeEl) tutOndeEl.textContent = 'Onde fica: ' + p.onde;
    if (tutTextoEl) tutTextoEl.textContent = p.texto;
    if (tutGoBtn) tutGoBtn.textContent = p.acaoLabel || 'Abrir agora';
    if (tutPrevBtn) tutPrevBtn.disabled = tutIdx === 0;
    if (tutNextBtn) tutNextBtn.disabled = tutIdx === TUT_PASSOS.length - 1;
    if (tutImgEl && tutImgFallback) {
      tutImgFallback.hidden = true;
      tutImgEl.hidden = false;
      tutImgEl.alt = p.alt;
      tutImgEl.src = p.img;
    }
    if (tutNav) {
      var btns = tutNav.querySelectorAll('button');
      btns.forEach(function (b, bi) {
        var on = bi === tutIdx;
        b.classList.toggle('active', on);
        b.setAttribute('aria-current', on ? 'step' : 'false');
      });
    }
  }

  function abrirTutorial(passoIdx) {
    if (!tutDlg) return;
    if (tutNav && !tutNav.childElementCount) {
      TUT_PASSOS.forEach(function (p, idx) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn-chip';
        b.textContent = p.curto;
        b.addEventListener('click', function () { renderTutorialPasso(idx); });
        tutNav.appendChild(b);
      });
    }
    renderTutorialPasso(typeof passoIdx === 'number' ? passoIdx : tutIdx);
    if (!tutDlg.open) tutDlg.showModal();
  }

  function fecharTutorial() {
    if (tutDlg && tutDlg.open) tutDlg.close();
  }

  if (tutImgEl) {
    tutImgEl.addEventListener('error', function () {
      tutImgEl.hidden = true;
      if (tutImgFallback) tutImgFallback.hidden = false;
    });
  }
  if (tutBtn) tutBtn.addEventListener('click', function () { abrirTutorial(0); });
  if (tutClose) tutClose.addEventListener('click', fecharTutorial);
  if (tutDlg) {
    tutDlg.addEventListener('click', function (ev) {
      if (ev.target === tutDlg) fecharTutorial();
    });
  }
  if (tutPrevBtn) tutPrevBtn.addEventListener('click', function () { renderTutorialPasso(tutIdx - 1); });
  if (tutNextBtn) tutNextBtn.addEventListener('click', function () { renderTutorialPasso(tutIdx + 1); });
  if (tutGoBtn) {
    tutGoBtn.addEventListener('click', function () {
      var p = TUT_PASSOS[tutIdx];
      fecharTutorial();
      if (p && typeof p.acao === 'function') p.acao();
    });
  }
