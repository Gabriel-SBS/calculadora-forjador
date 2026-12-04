  // Planejador de Downtime e Orçamento da Oficina (v9.0). As contas estão em
  // regras/downtime.js; aqui só a tela.

  function abrirDialogo(dlg) {
    if (!dlg) return;
    if (typeof dlg.showModal === 'function') dlg.showModal();
    else dlg.setAttribute('open', '');
  }
  function fecharDialogo(dlg) {
    if (!dlg) return;
    if (typeof dlg.close === 'function') dlg.close();
    else dlg.removeAttribute('open');
  }

  function pendentesDaLista() {
    return (Array.isArray(lista) ? lista : []).filter(function (r) { return r && !r.feito; });
  }

  // O item lembra se foi montado com ajudante; o planejador corrige as horas
  // quando a escolha de agora é outra.
  function ajudanteDoItemLista(st) {
    if (!st) return null;
    var ofi = st.oficina || 'forja';
    if (ofi === 'forja') return !!st.ajudante;
    if (ofi === 'bombas') return !!st.bmAjudante;
    if (ofi === 'herbalismo') return !!st.herbalAjudante;
    return null;
  }

  // ---- Planejador ----
  var downtimeDialog = document.getElementById('downtime-dialog');
  var dtDiasEl = document.getElementById('downtime-dias');
  var dtHorasEl = document.getElementById('downtime-horas');
  var dtAjudanteEl = document.getElementById('downtime-ajudante');
  var dtFilaEl = document.getElementById('downtime-fila');
  var dtLinhaEl = document.getElementById('downtime-linha');
  var dtAlertasEl = document.getElementById('downtime-alertas');
  var dtResumoEl = document.getElementById('downtime-resumo');
  var downtimeFila = [];
  var downtimePlano = null;

  var DT_STATUS = {
    ok: 'fica pronto',
    parcial: 'adianta',
    fora: 'não cabe',
    semRecurso: 'falta ouro'
  };

  function calcularPlanoDowntime() {
    var pend = pendentesDaLista();
    var porId = {};
    pend.forEach(function (r) { porId[r.id] = r; });
    downtimeFila = downtimeFila.filter(function (id) { return porId[id]; });
    pend.forEach(function (r) { if (downtimeFila.indexOf(r.id) === -1) downtimeFila.push(r.id); });
    var ordenados = downtimeFila.map(function (id) { return porId[id]; });
    var states = {};
    var fatores = {};
    var comAjudante = !!(dtAjudanteEl && dtAjudanteEl.checked);
    ordenados.forEach(function (r) {
      var st = decodificarEstadoItemLista(r);
      states[r.id] = st;
      var tinha = ajudanteDoItemLista(st);
      fatores[r.id] = tinha == null || tinha === comAjudante ? 1 : (comAjudante ? 0.5 : 2);
    });
    downtimePlano = planejarDowntime(ordenados, states, {
      carteira: typeof carteira !== 'undefined' ? carteira : { po: 0, pp: 0, pc: 0 },
      estoqueMateriais: typeof estoqueMateriais !== 'undefined' ? estoqueMateriais : [],
      estoqueRamos: typeof estoqueRamos !== 'undefined' ? estoqueRamos : null,
      estoquePolvora: typeof estoquePolvora !== 'undefined' ? estoquePolvora : null
    }, {
      dias: dtDiasEl ? dtDiasEl.value : 3,
      horasDia: dtHorasEl ? dtHorasEl.value : 8,
      fatores: fatores
    });
    downtimePlano.fatores = fatores;
    return downtimePlano;
  }

  function renderDowntime() {
    var plano = calcularPlanoDowntime();
    if (dtFilaEl) {
      dtFilaEl.innerHTML = '';
      plano.itens.forEach(function (it, i) {
        var li = document.createElement('li');
        li.className = 'downtime-item is-' + it.status;
        li.setAttribute('data-item-id', it.id);
        var nome = document.createElement('span');
        nome.className = 'downtime-item-nome';
        nome.textContent = (it.qtd > 1 ? it.qtd + '× ' : '') + it.nome;
        var meta = document.createElement('span');
        meta.className = 'forj-card-meta';
        var dias = it.inicioDia ? (it.inicioDia === it.fimDia ? 'dia ' + it.inicioDia : 'dias ' + it.inicioDia + '–' + it.fimDia) : '';
        meta.textContent = (it.horas != null ? fmt(it.horas) + 'h' : 'tempo do Mestre') + (dias ? ' · ' + dias : '') + ' · ' + DT_STATUS[it.status];
        var acoes = document.createElement('span');
        acoes.className = 'downtime-item-acoes';
        [['↑', -1, 'Subir na fila'], ['↓', 1, 'Descer na fila']].forEach(function (def) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'btn-ghost li-open-btn';
          b.textContent = def[0];
          b.setAttribute('aria-label', def[2] + ': ' + it.nome);
          b.disabled = def[1] < 0 ? i === 0 : i === plano.itens.length - 1;
          b.addEventListener('click', function () {
            downtimeFila = moverNaFila(downtimeFila, it.id, def[1]);
            renderDowntime();
          });
          acoes.appendChild(b);
        });
        li.appendChild(nome);
        li.appendChild(meta);
        li.appendChild(acoes);
        dtFilaEl.appendChild(li);
      });
      if (!plano.itens.length) {
        var vazio = document.createElement('li');
        vazio.className = 'mao-obra-note';
        vazio.textContent = 'Nada pendente na Lista.';
        dtFilaEl.appendChild(vazio);
      }
    }
    if (dtLinhaEl) {
      dtLinhaEl.innerHTML = '';
      plano.linhaDoTempo.forEach(function (d) {
        var row = document.createElement('div');
        row.className = 'downtime-dia' + (d.horas ? '' : ' is-livre');
        var rot = document.createElement('strong');
        rot.textContent = 'Dia ' + d.dia;
        var txt = document.createElement('span');
        txt.textContent = d.entradas.length
          ? d.entradas.map(function (e) { return e.nome + ' (' + fmt(e.horas) + 'h)'; }).join(', ')
          : 'livre';
        var barra = document.createElement('span');
        barra.className = 'downtime-barra';
        barra.style.setProperty('--uso', Math.round((d.horas / plano.horasDia) * 100) + '%');
        row.appendChild(rot);
        row.appendChild(txt);
        row.appendChild(barra);
        dtLinhaEl.appendChild(row);
      });
    }
    if (dtAlertasEl) {
      dtAlertasEl.innerHTML = '';
      plano.alertas.forEach(function (a) {
        var p = document.createElement('p');
        p.className = 'downtime-alerta';
        p.textContent = a;
        dtAlertasEl.appendChild(p);
      });
    }
    if (dtResumoEl) {
      var prontos = plano.concluem.length;
      dtResumoEl.textContent = fmt(plano.horasUsadas) + ' de ' + fmt(plano.horasDisponiveis) + 'h ocupadas · ' +
        (prontos ? prontos + (prontos === 1 ? ' item fica pronto' : ' itens ficam prontos') : 'nenhum item fica pronto') +
        (plano.deltaPc ? ' · Carteira ' + (plano.deltaPc > 0 ? '+' : '−') + fmtMoeda(Math.abs(plano.deltaPc) / 100) : '');
    }
  }

  function textoPlanoDowntime(plano) {
    var out = ['**Downtime: ' + plano.dias + (plano.dias === 1 ? ' dia' : ' dias') + ' de ' + fmt(plano.horasDia) + 'h**'];
    plano.linhaDoTempo.forEach(function (d) {
      out.push('• Dia ' + d.dia + ': ' + (d.entradas.length ? d.entradas.map(function (e) { return e.nome + ' (' + fmt(e.horas) + 'h)'; }).join(', ') : 'livre'));
    });
    if (plano.alertas.length) out.push('Atenção: ' + plano.alertas.join('; '));
    return out.join('\n');
  }

  var planejarBtn = document.getElementById('lista-planejar-btn');
  if (planejarBtn && downtimeDialog) {
    planejarBtn.addEventListener('click', function () {
      if (!pendentesDaLista().length) { showToast('Não há itens pendentes na Lista para planejar.'); return; }
      if (dtHorasEl && !dtHorasEl.dataset.mexido) dtHorasEl.value = String(getHorasDiaTrabalho() > 8 ? 8 : getHorasDiaTrabalho());
      if (dtAjudanteEl && !dtAjudanteEl.dataset.mexido) dtAjudanteEl.checked = !!(state && state.ajudante);
      renderDowntime();
      abrirDialogo(downtimeDialog);
    });
    [dtDiasEl, dtHorasEl, dtAjudanteEl].forEach(function (el) {
      if (!el) return;
      el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', function () {
        el.dataset.mexido = '1';
        renderDowntime();
      });
    });
    ['downtime-close', 'downtime-cancelar'].forEach(function (id) {
      var b = document.getElementById(id);
      if (b) b.addEventListener('click', function () { fecharDialogo(downtimeDialog); });
    });
    var dtCopiar = document.getElementById('downtime-copiar');
    if (dtCopiar) {
      dtCopiar.addEventListener('click', function () {
        var plano = calcularPlanoDowntime();
        copiarTexto(textoPlanoDowntime(plano)).then(function () {
          if (typeof morphBtn === 'function') morphBtn(dtCopiar, 'Copiado!');
        }, function () { showToast('Não consegui copiar.'); });
      });
    }
    var dtAplicar = document.getElementById('downtime-aplicar');
    if (dtAplicar) {
      dtAplicar.addEventListener('click', function () {
        if (typeof abaPodeGravar === 'function' && !abaPodeGravar()) return;
        var plano = calcularPlanoDowntime();
        if (!plano.concluem.length && !plano.parciais.length) {
          showToast('Nada para aplicar: nenhum item avança nesses dias.');
          return;
        }
        var prevLista = JSON.stringify(lista);
        // Horas parciais voltam para a escala do item (o fator do ajudante só vale no plano)
        plano.parciais.forEach(function (pp) {
          var r = lista.filter(function (x) { return x.id === pp.id; })[0];
          if (!r || r.horas == null) return;
          var f = plano.fatores[pp.id] || 1;
          var tot = r.horas * Math.max(1, r.qtd || 1);
          r.horasFeitas = +Math.min(tot, Math.max(0, num(r.horasFeitas, 0)) + pp.horas / f).toFixed(2);
        });
        var alvo = lista.filter(function (r) { return plano.concluem.indexOf(r.id) !== -1; });
        fecharDialogo(downtimeDialog);
        if (alvo.length && concluirItensListaIntegrado(alvo, { prevLista: prevLista })) return;
        salvarLista();
        renderLista();
        showToast('Horas dos dias de folga lançadas na Lista.', 'Desfazer', function () {
          lista = JSON.parse(prevLista);
          salvarLista();
          renderLista();
        }, 8000);
      });
    }
  }

  // ---- Orçamento ----
  var orcamentoDialog = document.getElementById('orcamento-dialog');
  var orcClienteEl = document.getElementById('orcamento-cliente');
  var orcMargemEl = document.getElementById('orcamento-margem');
  var orcSinalEl = document.getElementById('orcamento-sinal');
  var orcHorasEl = document.getElementById('orcamento-horas');
  var orcPreviaEl = document.getElementById('orcamento-previa');

  function orcamentoAtual() {
    var nome = state && typeof state.nomePersonagem === 'string' ? state.nomePersonagem.trim() : '';
    return montarOrcamento(pendentesDaLista(), {
      cliente: orcClienteEl ? orcClienteEl.value : '',
      oficina: nome ? 'Oficina de ' + nome : '',
      margemPct: orcMargemEl ? orcMargemEl.value : 20,
      sinalPct: orcSinalEl ? orcSinalEl.value : 50,
      horasDia: orcHorasEl ? orcHorasEl.value : 8
    });
  }
  function renderOrcamento() {
    if (orcPreviaEl) orcPreviaEl.textContent = textoOrcamentoDiscord(orcamentoAtual());
  }

  // Recibo em PNG (2×), no mesmo tom escuro do Cartão
  function desenharReciboOrcamento(orc) {
    var W = 560;
    var linhaH = 26;
    var H = 150 + orc.linhas.length * linhaH + 120;
    var esc = 2;
    var cv = document.createElement('canvas');
    cv.width = W * esc;
    cv.height = H * esc;
    var ctx = cv.getContext('2d');
    ctx.scale(esc, esc);
    ctx.fillStyle = '#1b1712';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#c9a25a';
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, W - 24, H - 24);
    ctx.fillStyle = '#f1e4c8';
    ctx.font = '700 24px Georgia, serif';
    ctx.fillText('Orçamento', 32, 56);
    ctx.font = '14px Georgia, serif';
    ctx.fillStyle = '#c9b48a';
    var sub = [orc.oficina, orc.cliente ? 'para ' + orc.cliente : ''].filter(Boolean).join(' · ');
    if (sub) ctx.fillText(sub, 32, 80);
    var y = 120;
    ctx.font = '15px system-ui, sans-serif';
    orc.linhas.forEach(function (l) {
      var nome = (l.qtd > 1 ? l.qtd + '× ' : '') + l.nome + (l.conserto ? ' (conserto)' : '');
      var preco = fmtMoeda(l.precoPc / 100);
      ctx.fillStyle = '#f1e4c8';
      var max = W - 64 - ctx.measureText(preco).width - 16;
      var t = nome;
      while (t.length > 3 && ctx.measureText(t).width > max) t = t.slice(0, -2);
      if (t !== nome) t = t.slice(0, -1) + '…';
      ctx.fillText(t, 32, y);
      ctx.textAlign = 'right';
      ctx.fillText(preco, W - 32, y);
      ctx.textAlign = 'left';
      y += linhaH;
    });
    ctx.strokeStyle = 'rgba(201,162,90,.5)';
    ctx.beginPath();
    ctx.moveTo(32, y - 10);
    ctx.lineTo(W - 32, y - 10);
    ctx.stroke();
    y += 14;
    ctx.font = '700 17px system-ui, sans-serif';
    ctx.fillStyle = '#f1e4c8';
    ctx.fillText('Total', 32, y);
    ctx.textAlign = 'right';
    ctx.fillText(fmtMoeda(orc.totalPc / 100), W - 32, y);
    ctx.textAlign = 'left';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillStyle = '#c9b48a';
    y += 28;
    if (orc.sinalPct > 0 && orc.sinalPct < 100) {
      ctx.fillText('Sinal ' + orc.sinalPct + '%: ' + fmtMoeda(orc.sinalPc / 100) + ' agora, ' + fmtMoeda(orc.restantePc / 100) + ' na entrega', 32, y);
      y += 22;
    }
    ctx.fillText('Prazo: ' + _prazoOrcamento(orc), 32, y);
    return cv;
  }

  var orcamentoBtn = document.getElementById('lista-orcamento-btn');
  if (orcamentoBtn && orcamentoDialog) {
    orcamentoBtn.addEventListener('click', function () {
      if (!pendentesDaLista().length) { showToast('Não há itens pendentes na Lista para orçar.'); return; }
      if (orcHorasEl && !orcHorasEl.dataset.mexido) orcHorasEl.value = String(getHorasDiaTrabalho() > 8 ? 8 : getHorasDiaTrabalho());
      renderOrcamento();
      abrirDialogo(orcamentoDialog);
    });
    [orcClienteEl, orcMargemEl, orcSinalEl, orcHorasEl].forEach(function (el) {
      if (el) el.addEventListener('input', function () { el.dataset.mexido = '1'; renderOrcamento(); });
    });
    ['orcamento-close', 'orcamento-cancelar'].forEach(function (id) {
      var b = document.getElementById(id);
      if (b) b.addEventListener('click', function () { fecharDialogo(orcamentoDialog); });
    });
    var orcCopiar = document.getElementById('orcamento-copiar');
    if (orcCopiar) {
      orcCopiar.addEventListener('click', function () {
        copiarTexto(textoOrcamentoDiscord(orcamentoAtual())).then(function () {
          if (typeof morphBtn === 'function') morphBtn(orcCopiar, 'Copiado!');
        }, function () { showToast('Não consegui copiar.'); });
      });
    }
    var orcPng = document.getElementById('orcamento-png');
    if (orcPng) {
      orcPng.addEventListener('click', function () {
        var orc = orcamentoAtual();
        var cv = desenharReciboOrcamento(orc);
        cv.toBlob(function (blob) {
          if (!blob) { showToast('Não consegui gerar a imagem.'); return; }
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url;
          a.download = 'orcamento' + (orc.cliente ? '-' + slugArquivo(orc.cliente) : '') + '.png';
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        }, 'image/png');
      });
    }
  }
