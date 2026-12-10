  // Guia visual interativo com prints das funcionalidades da Oficina do Forjador
  var TUT_PASSOS = [
    {
      curto: '1. Oficinas',
      titulo: 'As 4 oficinas no topo',
      onde: 'Abas do topo: Forja · Arcano & Alquimia · Bombas · Herbalismo',
      img: './assets/tutorial/01-oficinas.jpg',
      alt: 'Tela inicial da Oficina do Forjador com as 4 abas e cálculo de item',
      texto: 'Alterne entre Forja, Arcano & Alquimia, Bombas e Herbalismo pelas abas no topo (ou teclas 1 a 4). Escolha o equipamento e o material para ver custo, tempo de produção, vantagens e gerar o Cartão PNG para mandar no Discord.',
      acaoLabel: 'Ir para a Forja',
      acao: function () { if (typeof setOficina === 'function') setOficina('forja'); }
    },
    {
      curto: '2. Personagens',
      titulo: 'Múltiplos Personagens e troca rápida',
      onde: 'Barra do personagem → seletor de nome (Alt+P)',
      img: './assets/tutorial/02-personagens.jpg',
      alt: 'Janela Personagens e Mesas mostrando a aba Personagens',
      texto: 'Cada personagem tem a própria Carteira, Arsenal, Estoques, Caderno e Lista. Clique no nome do personagem na barra superior (ou aperte Alt+P) para criar perfis novos, duplicar, transferir ouro/itens ou trocar de mesa.',
      acaoLabel: 'Abrir Personagens',
      acao: function () { if (typeof abrirPerfisDialog === 'function') abrirPerfisDialog('personagens'); }
    },
    {
      curto: '3. Mesas & Editor',
      titulo: 'Regras da Casa, Homebrew e Modo Editor',
      onde: 'Personagens e Mesas (Alt+P) → aba Mesas',
      img: './assets/tutorial/03-mesas-editor.jpg',
      alt: 'Aba Mesas com Regras da Casa, Homebrew e Modo Editor do Catálogo aberto',
      texto: 'As configurações da campanha ficam dentro da aba Mesas. Lá você ajusta Regras da Casa, cadastra materiais/equipamentos Homebrew e usa o Modo Editor para mudar preço, dureza ou acrescentar vantagens e desvantagens em qualquer item do livro (com restauração em um clique).',
      acaoLabel: 'Abrir Mesas e Modo Editor',
      acao: function () {
        if (typeof abrirPerfisDialog === 'function') abrirPerfisDialog('mesas');
        var det = document.getElementById('editor-catalogo-details');
        if (det) det.open = true;
      }
    },
    {
      curto: '4. Ficha & Carteira',
      titulo: 'Ficha do Personagem e Carteira (PO/PP/PC)',
      onde: 'Barra do personagem → botão Ficha (Alt+F)',
      img: './assets/tutorial/04-ficha-carteira.jpg',
      alt: 'Janela Ficha do Personagem com Carteira, Arsenal e seções',
      texto: 'O botão Ficha já mostra quanto ouro você tem e concentra Carteira (PO, PP e PC com histórico e Desfazer), divisão de saque, Manutenção Diária, Estatísticas, impressão limpa em PDF e a tabela de referência dos 20 níveis.',
      acaoLabel: 'Abrir Ficha',
      acao: function () { if (typeof abrirFicha === 'function') abrirFicha(); }
    },
    {
      curto: '5. Arsenal',
      titulo: 'Arsenal do Personagem e onde ficam os Efeitos',
      onde: 'Ficha (Alt+F) → Arsenal do Personagem → botão Efeitos / Ver efeitos',
      img: './assets/tutorial/05-arsenal-card.jpg',
      alt: 'Card da arma Miragem no Arsenal destacando o botão Ver efeitos',
      texto: 'No Arsenal você controla o que está equipado, na mochila ou guardado (com peso pela Força), durabilidade, Óleo de Linhaça e venda. Clique em Efeitos / Ver efeitos no card de qualquer item para abrir sua ficha completa.',
      acaoLabel: 'Abrir Arsenal',
      acao: function () {
        if (typeof abrirFicha === 'function') abrirFicha();
        var det = document.getElementById('durabilidade-details');
        if (det) { det.open = true; det.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
      }
    },
    {
      curto: '6. Ficha de Efeitos',
      titulo: 'Ficha de Efeitos Longos (até 25 mil caracteres)',
      onde: 'Arsenal → botão Efeitos / Ver efeitos no card do item',
      img: './assets/tutorial/06-arsenal-efeitos.jpg',
      alt: 'Janela Ficha de Efeitos da arma Miragem formatada com títulos e tópicos',
      texto: 'Feita para itens de campanha com textos enormes: aceita até 25 mil caracteres com títulos (# e ##), negrito, itálico, tópicos (• ou -) e quebras de linha. Abre direto no modo leitura para a hora do combate e tem botão Editar e Copiar texto pro Discord.',
      acaoLabel: 'Abrir Arsenal',
      acao: function () {
        if (typeof abrirFicha === 'function') abrirFicha();
        var det = document.getElementById('durabilidade-details');
        if (det) { det.open = true; det.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
      }
    },
    {
      curto: '7. Caderno',
      titulo: 'Caderno Formatado e Lembretes',
      onde: 'Ficha (Alt+F) → Caderno da Oficina e Campanha',
      img: './assets/tutorial/07-caderno.jpg',
      alt: 'Caderno da Oficina com barra de formatação e pré-visualização',
      texto: 'Use a barra de formatação (ou Ctrl+B, Ctrl+I e Enter automático em listas) para anotar NPCs, preços e pistas com títulos, tópicos e quebras de linha. Clique em Visualizar para ler tudo formatado ou Copiar notas para colar direto no Discord.',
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
      onde: 'Barra do personagem → Iniciar sessão / Diário',
      img: './assets/tutorial/08-sessao-diario.jpg',
      alt: 'Janela Diário de Campanha com registro das sessões',
      texto: 'Clique em Iniciar sessão quando a mesa começar e Encerrar sessão no final: o site compara quanto ouro entrou e saiu, o que foi forjado e o material gasto, salvando tudo no Diário já pronto para copiar no Discord.',
      acaoLabel: 'Abrir Diário',
      acao: function () { var b = document.getElementById('forj-diario-btn'); if (b) b.click(); }
    },
    {
      curto: '9. Busca & Backup',
      titulo: 'Busca Rápida (Ctrl+K) e Backup .json',
      onde: 'Ícone de lupa no canto superior direito (Ctrl+K) e rodapé',
      img: './assets/tutorial/09-paleta-backup.jpg',
      alt: 'Paleta de comandos Ctrl+K aberta no topo da página',
      texto: 'Não lembra onde fica alguma tela? Aperte Ctrl+K (ou toque na lupa no topo) e digite o que procura. Para levar seus personagens do PC para o celular ou conectar com o Cozinheiro, use Backup e Diagnóstico no rodapé.',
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
