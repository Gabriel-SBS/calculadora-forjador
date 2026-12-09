  // v9.5: Modo Embutido (?embed=1) e protocolo postMessage para a Bancada Multiversal
  var isEmbedMode = /[?&]embed=1(?:&|$)/.test(window.location.search || '');
  if (isEmbedMode) {
    document.documentElement.setAttribute('data-embed', '1');
  }

  function emitirEventoBancada(tipo, dados) {
    if (!isEmbedMode || !window.parent || window.parent === window) return;
    try {
      window.parent.postMessage(montarEventoBancada(tipo, dados), '*');
    } catch (e) {}
  }

  function coletarResumoEmbed() {
    var nome = (typeof nomeDoPersonagemAtual === 'function' && nomeDoPersonagemAtual()) || (state && state.nomePersonagem) || 'Forjador';
    var saldoPo = typeof carteiraParaPc === 'function' && typeof carteira !== 'undefined'
      ? Math.round((carteiraParaPc(carteira) / 100) * 100) / 100
      : 0;
    var resumoTxt = '';
    if (typeof gerarResumoSessaoDiscord === 'function' && typeof coletarSnapshotAtual === 'function') {
      try { resumoTxt = gerarResumoSessaoDiscord(coletarSnapshotAtual()); } catch (e) {}
    }
    return {
      personagem: nome,
      nivel: (state && state.nivelForjador) || 1,
      arquetipo: (state && state.arquetipoForjador) || 'geral',
      oficina: (state && state.oficina) || 'forja',
      ouroPo: saldoPo,
      resumoMestre: resumoTxt
    };
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('message', function (ev) {
      var msg = ev && ev.data;
      if (!msg || typeof msg !== 'object') return;
      if (msg.tipo === 'bancada:tema' && (msg.tema === 'light' || msg.tema === 'dark')) {
        document.documentElement.setAttribute('data-theme', msg.tema);
        var temaKey = document.documentElement.getAttribute('data-tema-key') || 'tema';
        try { localStorage.setItem(temaKey, msg.tema); } catch (e) {}
      } else if (msg.tipo === 'bancada:abrir-aba' && (msg.aba === 'forja' || msg.aba === 'arcano' || msg.aba === 'bombas' || msg.aba === 'herbalismo')) {
        if (typeof setOficina === 'function') setOficina(msg.aba);
      } else if (msg.tipo === 'bancada:pedir-resumo') {
        emitirEventoBancada('bancada:resumo', coletarResumoEmbed());
      }
    });

    if (isEmbedMode) {
      emitirEventoBancada('bancada:pronto', {
        versao: typeof NOVIDADES_VERSAO !== 'undefined' ? NOVIDADES_VERSAO : 'v9.5',
        oficina: (state && state.oficina) || 'forja',
        tema: document.documentElement.getAttribute('data-theme') || 'dark'
      });
    }
  }
