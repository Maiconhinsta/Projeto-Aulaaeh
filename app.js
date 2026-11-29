document.addEventListener('DOMContentLoaded', function () {
  // ============================================================
  // [SUPABASE - LIGAMENTO AO BANCO]
  // ============================================================
  var SUPABASE_URL = 'https://qnukzsgpzylynrquuxjl.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_Td_oFUBFjlYzf6eSr3N1nw_mPBewk5S';
  var SUPABASE_HEADERS = {
    'apikey': SUPABASE_KEY,
    'Authorization': 'Bearer ' + SUPABASE_KEY,
    'Content-Type': 'application/json',
    'Prefer': 'return=representation'
  };

  function sbGet(tabela) {
    return fetch(SUPABASE_URL + '/rest/v1/' + tabela + '?select=*', { headers: SUPABASE_HEADERS })
      .then(function(r){ return r.json(); })
      .catch(function(){ return null; });
  }
  function sbPost(tabela, dados) {
    return fetch(SUPABASE_URL + '/rest/v1/' + tabela, { method: 'POST', headers: SUPABASE_HEADERS, body: JSON.stringify(dados) })
      .catch(function(){});
  }
  function profDoBancoParaApp(p) {
    var emojiPorCat = { 'Surf': '🏄', 'Penteado Afro': '💇', 'Xadrez': '♟️', 'Age of Empires': '♟️', 'Skate': '🛹', 'Culinária': '🍕', 'Pizza': '🍕' };
    return {
      nome: p.nome,
      cat: p.categoria || 'Surf',
      cats: [p.categoria || 'Surf'],
      preco: Number(p.preco) || 50,
      nota: Number(p.nota) || 5.0,
      somaNotas: Number(p.nota || 5) * 10,
      qtdNotas: 10,
      aulas: 0,
      local: p.local || 'Aracaju',
      emoji: emojiPorCat[p.categoria] || '👤',
      bio: p.bio || '',
      depo: '',
      foto: p.foto_url || '',
      verificado: !!p.verificado,
      _doSupabase: true
    };
  }
  function profDoAppParaBanco(p) {
    return { nome: p.nome, categoria: p.cat, preco: p.preco, nota: p.nota, local: p.local, bio: p.bio || '', foto_url: p.foto || '', verificado: !!p.verificado };
  }
  // Remove duplicatas por nome, mantendo o primeiro
  function limparDuplicatasProfs() {
    var vistos = {};
    var limpos = [];
    for (var i = 0; i < profs.length; i++) {
      if (!vistos[profs[i].nome]) { vistos[profs[i].nome] = true; limpos.push(profs[i]); }
    }
    profs = limpos;
  }
  function carregarProfessoresDoSupabase() {
    return sbGet('professores').then(function(lista){
      if (!lista || !lista.length) return;
      // Deduplica o que veio do banco também
      var vistosBanco = {};
      var listaLimpa = [];
      lista.forEach(function(p){ if(!vistosBanco[p.nome]){ vistosBanco[p.nome]=true; listaLimpa.push(p); } });
      listaLimpa.forEach(function(pBanco){
        var novo = profDoBancoParaApp(pBanco);
        var existente = null;
        for (var i=0; i<profs.length; i++) { if (profs[i].nome === novo.nome) { existente = profs[i]; break; } }
        if (existente) {
          existente.cat = novo.cat; existente.cats = novo.cats; existente.preco = novo.preco;
          existente.nota = novo.nota; existente.local = novo.local; existente.bio = novo.bio || existente.bio;
          if (novo.foto) existente.foto = novo.foto;
          existente._doSupabase = true;
        } else {
          profs.push(novo);
        }
      });
      limparDuplicatasProfs();
      try { salvarTudo(); } catch(e) {}
      try { renderProfs(); } catch(e) {}
      console.log('[Aulaê + Supabase] Professores carregados do banco:', listaLimpa.length);
    });
  }
  // CORRIGIDO: só sincroniza 1 vez, nunca mais duplica
  function sincronizarComSupabase() {
    if (window._aulaeJaSincronizou) return;
    window._aulaeJaSincronizou = true;
    profs.forEach(function(p){
      if (!p._doSupabase) {
        p._doSupabase = true;
        sbPost('professores', profDoAppParaBanco(p));
      }
    });
    if (typeof agendaSalva !== 'undefined' && agendaSalva.length) {
      var ultima = agendaSalva[0];
      if (ultima && !ultima._noSupabase) {
        ultima._noSupabase = true;
        sbPost('aulas', { professor_nome: ultima.prof || ultima.texto || '', aluno_nome: state.nome || 'Maicon', data_aula: ultima.ano ? (ultima.ano + '-' + String(ultima.mes+1).padStart(2,'0') + '-' + String(ultima.dia).padStart(2,'0')) : null, total: Number(ultima.total)||0, sinal: Number(ultima.sinal)||0, restante: Number(ultima.restante)||0, status: ultima.status || 'aguardando' });
      }
    }
    if (typeof avaliacoesSalvas !== 'undefined' && avaliacoesSalvas.length) {
      var ultAv = avaliacoesSalvas[0];
      if (ultAv && !ultAv._noSupabase) {
        ultAv._noSupabase = true;
        sbPost('avaliacoes', { professor_nome: ultAv.prof || '', aluno_nome: state.nome || 'Maicon', nota: Number(ultAv.nota)||5, texto: ultAv.texto || '' });
      }
    }
  }
  // ============================================================
  // FIM DO BLOCO SUPABASE
  // ============================================================

  var users = ['@Carlos', '@Susuh', '@Lekinho', '@Rodrigo', '@Ana', '@Maicon', '@Nailton', '@Arthur'];
  var defaultProfs = [
    { nome: 'Lekinho - A Lenda', cat: 'Surf', cats: ['Surf'], preco: 60, nota: 4.9, somaNotas: 49, qtdNotas: 10, aulas: 128, local: 'Atalaia', emoji: '🏄', bio: '', depo: '' },
    { nome: 'Susuh', cat: 'Penteado Afro', cats: ['Penteado Afro'], preco: 50, nota: 5.0, somaNotas: 50, qtdNotas: 10, aulas: 96, local: 'Aracaju', emoji: '💇', bio: '', depo: '' },
    { nome: 'Ana', cat: 'Xadrez', cats: ['Xadrez'], preco: 40, nota: 4.8, somaNotas: 48, qtdNotas: 10, aulas: 74, local: 'Centro', emoji: '♟️', bio: '', depo: '' },
    { nome: 'Nailton', cat: 'Xadrez', cats: ['Xadrez', 'Age of Empires'], preco: 40, nota: 5.0, somaNotas: 50, qtdNotas: 10, aulas: 12, local: 'Aracaju', emoji: '♟️', bio: '', depo: '' },
    { nome: 'Rodrigo', cat: 'Surf', cats: ['Surf'], preco: 60, nota: 4.7, somaNotas: 47, qtdNotas: 10, aulas: 82, local: 'Atalaia', emoji: '🏄', bio: '', depo: '' },
    { nome: 'Carlos', cat: 'Skate', cats: ['Skate'], preco: 45, nota: 4.8, somaNotas: 48, qtdNotas: 10, aulas: 61, local: 'Orla', emoji: '🛹', bio: '', depo: '' },
    { nome: 'Maicon Scofield', cat: 'Surf', cats: ['Surf'], preco: 55, nota: 5.0, somaNotas: 50, qtdNotas: 10, aulas: 40, local: 'Aracaju', emoji: '🏄', bio: '', depo: '' },
    { nome: 'Arthur', cat: 'Culinária', cats: ['Culinária', 'Pizza'], preco: 70, nota: 5.0, somaNotas: 50, qtdNotas: 10, aulas: 18, local: 'Aracaju', emoji: '🍕', bio: 'Pizza com massa de fermentação natural, do zero. Aprende a fazer em casa, massa, molho e forno. Também ensino outras receitas.', depo: '' }
  ];
  var PACOTES = [
    { qtd: 1, label: 'Avulso - 1 aula', desc: 0 },
    { qtd: 4, label: 'Pacote 4 aulas - 5% OFF', desc: 0.05 },
    { qtd: 8, label: 'Pacote 8 aulas - 10% OFF', desc: 0.10 },
    { qtd: 12, label: 'Pacote 12 aulas - 15% OFF', desc: 0.15 }
  ];
  var MESES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
  var hojeObj = new Date();
  var saved = null;
  try { saved = JSON.parse(localStorage.getItem('aulae_v9') || 'null'); } catch (e) { saved = null; }
  var state = { nome: 'Maicon', pct: 70, face: false, creditos: 0, foto: '', dia: hojeObj.getDate(), mes: hojeObj.getMonth(), ano: hojeObj.getFullYear(), payProf: 'Lekinho - Surf', payPreco: 60, payMetodo: 'credito', recarga: 50, catFiltro: 'Tudo', profSelecionado: null, avaliando: null, estrelas: 5, deferredPrompt: null, payTipo: 'avulso', payPacote: PACOTES[0], paySinalPct: 0.50, payTotal: 60, paySinal: 30, payRestante: 30, pacotesAtivos: [], sinaisAtivos: [] };
  var profs = defaultProfs;
  var extratoSalvo = [];
  var agendaSalva = [];
  var avaliacoesSalvas = [];
  if (saved) {
    if (saved.creditos !== undefined) state.creditos = saved.creditos;
    if (saved.nome) state.nome = saved.nome;
    if (saved.foto) state.foto = saved.foto;
    if (saved.profs) profs = saved.profs;
    if (saved.extrato) extratoSalvo = saved.extrato;
    if (saved.agenda) agendaSalva = saved.agenda;
    if (saved.avaliacoes) avaliacoesSalvas = saved.avaliacoes;
    if (saved.pacotesAtivos) state.pacotesAtivos = saved.pacotesAtivos;
    if (saved.sinaisAtivos) state.sinaisAtivos = saved.sinaisAtivos;
  }
  if (!profs.some(function(p){ return p.nome === 'Nailton'; })) {
    profs.push({ nome: 'Nailton', cat: 'Xadrez', cats: ['Xadrez', 'Age of Empires'], preco: 40, nota: 5.0, somaNotas: 50, qtdNotas: 10, aulas: 12, local: 'Aracaju', emoji: '♟️', bio: '', depo: '' });
  }
  if (!profs.some(function(p){ return p.nome === 'Arthur'; })) {
    profs.push({ nome: 'Arthur', cat: 'Culinária', cats: ['Culinária', 'Pizza'], preco: 70, nota: 5.0, somaNotas: 50, qtdNotas: 10, aulas: 18, local: 'Aracaju', emoji: '🍕', bio: 'Pizza com massa de fermentação natural, do zero. Aprende a fazer em casa, massa, molho e forno. Também ensino outras receitas.', depo: '' });
  }
  function salvarTudo() {
    try {
      localStorage.setItem('aulae_v9', JSON.stringify({ creditos: state.creditos, nome: state.nome, foto: state.foto, profs: profs, extrato: extratoSalvo, agenda: agendaSalva, avaliacoes: avaliacoesSalvas, pacotesAtivos: state.pacotesAtivos, sinaisAtivos: state.sinaisAtivos }));
    } catch (e) {}
  }
  function fmt(v) { return 'R$ ' + v.toFixed(2).replace('.', ','); }
  function fmtData(dia, mes, ano) { return dia + ' de ' + MESES[mes] + ' de ' + ano; }
  function showStep(n) {
    document.querySelectorAll('.step').forEach(function (s) { s.classList.remove('active'); });
    var el = document.getElementById('step' + n); if (el) el.classList.add('active');
    window.scrollTo(0, 0);
  }
  function setNome() {
    var v = document.getElementById('inNome').value.trim();
    if (v) { state.nome = v; var ns=document.getElementById('nomeShow'); if(ns) ns.textContent = v.split(' ')[0]; var pn=document.getElementById('perfilNome'); if(pn) pn.textContent = v; }
    return v;
  }
  function updateSaldo() {
    var c=document.getElementById('creditos'); if(c) c.textContent = state.creditos;
    var sr=document.getElementById('saldoReais'); if(sr) sr.textContent = state.creditos.toFixed(2).replace('.', ',');
    document.querySelectorAll('.saldoTxt').forEach(function (e) { e.textContent = state.creditos; });
  }
  function addExtrato(txt, valor) { extratoSalvo.unshift({ txt: txt, val: valor }); renderExtrato(); salvarTudo(); }
  function renderExtrato() {
    var box = document.getElementById('extratoList'); if (!box) return; box.innerHTML = '';
    if (extratoSalvo.length === 0) { box.innerHTML = '<p class="muted">Nenhuma movimentação ainda. Recarregue pra começar.</p>'; return; }
    extratoSalvo.forEach(function (it) { var d = document.createElement('div'); d.className = 'extrato-item'; d.innerHTML = '<span>' + it.txt + '</span><b>' + it.val + '</b>'; box.appendChild(d); });
  }
  function renderAgenda() {
    var box = document.getElementById('listaAgenda'); if (!box) return; box.innerHTML = '';
    if (agendaSalva.length === 0) { box.innerHTML = '<p class="muted">Nenhuma aula marcada ainda. Compre um pacote ou agende uma aula.</p>'; return; }
    agendaSalva.forEach(function (it, idx) {
      var div = document.createElement('div'); div.className = 'card';
      var dataTxt = it.dia ? fmtData(it.dia, it.mes !== undefined ? it.mes : state.mes, it.ano !== undefined ? it.ano : state.ano) : 'Data a definir';
      var statusTxt = it.status==='aguardando' ? 'Aguardando - Sinal pago' : it.status==='concluida' ? 'Concluída' : 'Falta do aluno';
      var btns = '';
      if(it.status==='aguardando'){ btns = '<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn btn-dark btnConcluir" style="flex:1">Concluir aula - Pagar restante '+fmt(it.restante)+'</button><button class="btn btn-light btnFalta" style="flex:1">Aluno não compareceu</button></div>'; }
      else if(it.status==='paga'){ btns = '<button class="btn btn-dark btnAvaliarAgenda" style="margin-top:8px">Avaliar essa aula</button>'; }
      div.innerHTML = statusTxt+' <b>'+it.texto+'</b><br><span class="muted">📅 '+dataTxt+' - Sinal: '+fmt(it.sinal)+' - Restante: '+fmt(it.restante)+' - Total: '+fmt(it.total)+'</span>'+btns;
      var bC=div.querySelector('.btnConcluir'); if(bC) bC.addEventListener('click', function(){ concluirAula(idx); });
      var bF=div.querySelector('.btnFalta'); if(bF) bF.addEventListener('click', function(){ registrarFalta(idx); });
      var bA=div.querySelector('.btnAvaliarAgenda'); if(bA) bA.addEventListener('click', function () { abrirAvaliar(it.prof, it.preco); });
      box.appendChild(div);
    });
  }
  function concluirAula(idx){
    var it = agendaSalva[idx];
    if(state.creditos < it.restante){ alert('Saldo insuficiente para pagar o restante. Recarregue.'); return; }
    state.creditos -= it.restante; addExtrato('Restante aula '+it.prof, '-'+it.restante+' créditos');
    it.status='paga';
    updateSaldo(); renderAgenda(); salvarTudo(); alert('Aula concluída!');
  }
  function registrarFalta(idx){
    var it = agendaSalva[idx];
    if(!confirm('Confirmar que o aluno não compareceu? O sinal de '+fmt(it.sinal)+' será dividido: 85% professor / 15% Aulaê.')) return;
    it.status='falta';
    renderAgenda(); salvarTudo(); alert('Falta registrada.');
  }
  function renderAvaliacoes() {
    var box = document.getElementById('listaAvaliacoes'); if (!box) return; box.innerHTML = '';
    avaliacoesSalvas.forEach(function (av) { var d = document.createElement('div'); d.className = 'card'; d.innerHTML = '<b>' + av.prof + '</b> <span class="stars">' + '★'.repeat(av.nota) + '</span><p class="muted" style="margin-top:6px">' + av.texto + '</p>'; box.appendChild(d); });
  }
  var b2=document.getElementById('btnTo2'); if(b2) b2.addEventListener('click', function () { if (!setNome()) { document.getElementById('msg1').textContent = 'Digite seu nome para continuar.'; return; } document.getElementById('msg1').textContent = ''; showStep(2); });
  var bb1=document.getElementById('btnBack1'); if(bb1) bb1.addEventListener('click', function () { showStep(1); });
  var b3=document.getElementById('btnTo3'); if(b3) b3.addEventListener('click', function () { showStep(3); });
  var bb2=document.getElementById('btnBack2'); if(bb2) bb2.addEventListener('click', function () { showStep(2); });
  document.querySelectorAll('.opt').forEach(function (opt) { opt.addEventListener('click', function () { document.querySelectorAll('.opt').forEach(function (o) { o.classList.remove('sel'); }); opt.classList.add('sel'); }); });
  var be=document.getElementById('btnEnter'); if(be) be.addEventListener('click', function () { document.getElementById('onboarding').style.display = 'none'; document.getElementById('app').style.display = 'block'; if(state.foto){ var pa=document.getElementById('perfilAvatar'); if(pa) pa.innerHTML='<img src="'+state.foto+'" style="width:100%;height:100%;object-fit:cover;border-radius:50%">'; } updateSaldo(); renderExtrato(); renderAgenda(); renderAvaliacoes(); renderProfs(); renderCalendario(); atualizarPrecoLabel(); });
  document.querySelectorAll('nav button').forEach(function (btn) { btn.addEventListener('click', function () { document.querySelectorAll('nav button').forEach(function (b) { b.classList.remove('sel'); }); btn.classList.add('sel'); document.querySelectorAll('.wrap').forEach(function (w) { w.classList.add('hidden'); }); var p=document.getElementById('page-' + btn.dataset.page); if(p) p.classList.remove('hidden'); }); });
  function irParaBuscar(cat){
    state.catFiltro = cat || 'Tudo';
    document.querySelectorAll('#filtrosCat .pill').forEach(function(p){ p.classList.toggle('sel', p.dataset.cat === state.catFiltro); });
    document.querySelectorAll('nav button').forEach(function(b){ b.classList.remove('sel'); });
    document.querySelectorAll('nav button[data-page="buscar"]').forEach(function(b){ b.classList.add('sel'); });
    document.querySelectorAll('.wrap').forEach(function(w){ w.classList.add('hidden'); });
    var p=document.getElementById('page-buscar'); if(p) p.classList.remove('hidden');
    renderProfs();
  }
  document.querySelectorAll('.cat-item').forEach(function(el){ el.addEventListener('click', function(){ irParaBuscar(el.dataset.cat); }); });
  document.querySelectorAll('.feed-cat-pill').forEach(function(el){ el.addEventListener('click', function(){ irParaBuscar(el.dataset.cat); }); });
  function renderProfs() {
    var lista = document.getElementById('listaProfessores'); if(!lista) return;
    var busca = document.getElementById('buscaNome').value.toLowerCase();
    var maxPreco = Number(document.getElementById('filtroPreco').value);
    lista.innerHTML = '';
    var filtrados = profs.filter(function (p) {
      var listaCats = p.cats || [p.cat];
      var matchCat = state.catFiltro === 'Tudo' || listaCats.includes(state.catFiltro) || (state.catFiltro==='Culinária' && listaCats.includes('Pizza')) || (state.catFiltro==='Pizza' && listaCats.includes('Culinária'));
      var matchNome = p.nome.toLowerCase().includes(busca) || p.cat.toLowerCase().includes(busca) || listaCats.join(' ').toLowerCase().includes(busca) || (p.bio||'').toLowerCase().includes(busca);
      return matchCat && matchNome && p.preco <= maxPreco;
    });
    var qr=document.getElementById('qtdResult'); if(qr) qr.textContent = filtrados.length;
    filtrados.forEach(function (p) {
      var card = document.createElement('div'); card.className = 'card prof-card';
      var catsTxt = (p.cats || [p.cat]).join(' - ');
      var bioTxt = (p.bio && p.bio.trim() !== '') ? p.bio : 'Sem descrição ainda. O professor vai preencher no perfil dele.';
      var fotoHtml = p.foto ? '<img src="'+p.foto+'" style="width:100%;height:100%;object-fit:cover;border-radius:50%">' : p.emoji;
      card.innerHTML = '<div class="prof-avatar">' + fotoHtml + '</div><div style="flex:1"><b>' + p.nome + '</b> <span class="stars">★ ' + p.nota.toFixed(1) + '</span><div class="muted">' + catsTxt + ' - ' + p.local + ' - <b>R$ ' + p.preco + '/aula</b></div><p class="muted" style="margin-top:6px">' + bioTxt + '</p><button class="btn btn-dark" style="margin-top:10px">Agendar Aula / Pacote</button></div>';
      card.querySelector('button').addEventListener('click', function () { abrirPagamento(p.nome + ' - ' + p.cat, p.preco); });
      lista.appendChild(card);
    });
  }
  function atualizarPrecoLabel(){ var fp=document.getElementById('filtroPreco'); var lb=document.getElementById('filtroPrecoVal'); if(fp && lb) lb.textContent = 'R$ ' + fp.value + ',00'; }
  var bn=document.getElementById('buscaNome'); if(bn) bn.addEventListener('input', renderProfs);
  var fp=document.getElementById('filtroPreco'); if(fp){ fp.addEventListener('input', function(){ atualizarPrecoLabel(); renderProfs(); }); fp.addEventListener('change', renderProfs); }
  var bh=document.getElementById('buscaHeader'); if(bh) bh.addEventListener('input', function(){ var b2=document.getElementById('buscaNome'); if(b2) b2.value=bh.value; document.querySelectorAll('nav button').forEach(function(b){ b.classList.remove('sel'); }); document.querySelectorAll('nav button[data-page="buscar"]').forEach(function(b){ b.classList.add('sel'); }); document.querySelectorAll('.wrap').forEach(function(w){ w.classList.add('hidden'); }); var p=document.getElementById('page-buscar'); if(p) p.classList.remove('hidden'); renderProfs(); });
  document.querySelectorAll('#filtrosCat .pill').forEach(function (pill) { pill.addEventListener('click', function () { document.querySelectorAll('#filtrosCat .pill').forEach(function (p) { p.classList.remove('sel'); }); pill.classList.add('sel'); state.catFiltro = pill.dataset.cat; renderProfs(); }); });
  function criarSeletorPacoteSinal(){
    var box=document.getElementById('v81Box'); if(box) return box;
    var payDesc=document.getElementById('payDesc'); if(!payDesc) return null;
    box=document.createElement('div'); box.id='v81Box'; box.style.marginTop='12px';
    box.innerHTML = '<label>Avulso ou Pacote?</label><select id="selPacote" style="margin-top:8px"><option value="0">Avulso - 1 aula - sem desconto</option><option value="1">Pacote 4 aulas - 5% OFF</option><option value="2">Pacote 8 aulas - 10% OFF</option><option value="3">Pacote 12 aulas - 15% OFF</option></select><div style="background:#FFF3E8;border-radius:12px;padding:12px;margin-top:12px"><b>🤝 Sinal fixo: 50% do valor</b><br><span class="muted">Não dá pra mudar. 50% pra agendar, 50% pra concluir.</span></div><div id="resumoV81" style="background:#FFF3E8;border-radius:12px;padding:12px;margin-top:12px;font-size:13px;line-height:1.6"></div><p class="muted" style="margin-top:8px">Pacote cria as aulas no calendário, uma a cada 2 dias, começando amanhã. Você pode mudar o dia clicando no calendário.</p>';
    payDesc.parentNode.insertBefore(box, payDesc.nextSibling);
    return box;
  }
  function atualizarResumo(){
    var totalBruto = state.payPreco * state.payPacote.qtd;
    var total = totalBruto * (1 - state.payPacote.desc);
    var sinal = total * 0.50;
    var restante = total - sinal;
    state.payTotal = total; state.paySinal = sinal; state.payRestante = restante; state.paySinalPct = 0.50;
    var r=document.getElementById('resumoV81'); if(r) r.innerHTML = '<b>'+state.payPacote.label+'</b><br>Valor: '+fmt(totalBruto)+' - com desconto: <b>'+fmt(total)+'</b><br>Sinal agora (50% fixo) : <b>'+fmt(sinal)+'</b><br>Restante ao concluir: <b>'+fmt(restante)+'</b><br>📅 Vai criar '+state.payPacote.qtd+' aula(s) no calendário.';
    var pv=document.getElementById('payValor'); if(pv) pv.textContent = fmt(total);
    var pp=document.getElementById('payProf'); if(pp) pp.textContent = fmt(total*0.9);
    var pt=document.getElementById('payTaxa'); if(pt) pt.textContent = fmt(total*0.1);
    var ptot=document.getElementById('payTotal'); if(ptot) ptot.textContent = fmt(total);
    var btn=document.getElementById('btnConfirmPay'); if(btn) btn.textContent = 'PAGAR SINAL '+fmt(sinal)+' E AGENDAR';
  }
  function abrirPagamento(prof, preco) {
    state.payProf = prof; state.payPreco = preco; state.payPacote = PACOTES[0]; state.paySinalPct = 0.50;
    criarSeletorPacoteSinal();
    var pd=document.getElementById('payDesc'); if(pd) pd.textContent = 'Aula com ' + prof;
    var sp=document.getElementById('selPacote'); if(sp){ sp.value='0'; sp.onchange=function(){ state.payPacote=PACOTES[Number(sp.value)]; atualizarResumo(); }; }
    atualizarResumo();
    document.getElementById('modalPay').classList.add('open');
  }
  document.querySelectorAll('.btnAgendar').forEach(function (btn) { btn.addEventListener('click', function () { abrirPagamento(btn.dataset.prof, Number(btn.dataset.preco)); }); });
  document.querySelectorAll('.close-modal').forEach(function (el) { el.addEventListener('click', function (e) { e.preventDefault(); el.closest('.modal').classList.remove('open'); }); });
  var oc=document.getElementById('optCredito'); if(oc) oc.addEventListener('click', function(){ oc.classList.add('sel'); var op=document.getElementById('optPix'); if(op) op.classList.remove('sel'); state.payMetodo='credito'; });
  var opx=document.getElementById('optPix'); if(opx) opx.addEventListener('click', function(){ opx.classList.add('sel'); var oc2=document.getElementById('optCredito'); if(oc2) oc2.classList.remove('sel'); state.payMetodo='pix'; });
  var bcp=document.getElementById('btnConfirmPay'); if(bcp) bcp.addEventListener('click', function(){
    if(state.payMetodo==='credito'){
      if(state.creditos < state.paySinal){ alert('Saldo insuficiente para o sinal de '+fmt(state.paySinal)+'. Recarregue.'); return; }
      state.creditos -= state.paySinal; addExtrato('Sinal - '+state.payProf+' ('+state.payPacote.label+')', '-'+state.paySinal+' créditos');
    } else { addExtrato('Sinal Pix - '+state.payProf+' ('+state.payPacote.label+')', '-'+fmt(state.paySinal)); }
    var qtd = state.payPacote.qtd;
    var sinalPorAula = qtd > 0 ? state.paySinal / qtd : state.paySinal;
    var restantePorAula = qtd > 0 ? state.payRestante / qtd : state.payRestante;
    for(var i=0; i<qtd; i++){
      var d = new Date(); d.setDate(d.getDate() + 1 + (i*2));
      agendaSalva.unshift({ texto: state.payProf+' - Aula '+(i+1)+' de '+qtd+' - '+state.payPacote.label, prof: state.payProf, preco: state.payPreco, total: state.payTotal / qtd, sinal: sinalPorAula, restante: restantePorAula, status: 'aguardando', dia: d.getDate(), mes: d.getMonth(), ano: d.getFullYear() });
    }
    updateSaldo(); renderAgenda(); renderCalendario(); salvarTudo(); document.getElementById('modalPay').classList.remove('open');
    alert('Agendado! Criamos '+qtd+' aula(s) no calendário, uma a cada 2 dias, começando amanhã. Sinal '+fmt(state.paySinal)+' (50% fixo).');
  });
  function abrirAvaliar(prof, preco) { state.avaliando = { prof: prof, preco: preco }; var ad=document.getElementById('avaliarDesc'); if(ad) ad.textContent = 'Como foi sua aula com ' + prof + '?'; document.getElementById('modalAvaliar').classList.add('open'); }
  document.querySelectorAll('.star-btn').forEach(function(b){ b.addEventListener('click', function(){ state.estrelas=Number(b.dataset.star); document.querySelectorAll('.star-btn').forEach(function(x){ x.classList.toggle('on', Number(x.dataset.star) <= state.estrelas); }); }); });
  var bea=document.getElementById('btnEnviarAvaliacao'); if(bea) bea.addEventListener('click', function(){ if(!state.avaliando) return; var txt=document.getElementById('avaliarTexto').value || 'Aula top!'; avaliacoesSalvas.unshift({ prof: state.avaliando.prof, nota: state.estrelas, texto: txt }); renderAvaliacoes(); renderProfs(); salvarTudo(); document.getElementById('modalAvaliar').classList.remove('open'); alert('Obrigado! Avaliação salva.'); });
  function renderCalendario(){
    var g=document.getElementById('calGrid'); if(!g) return; g.innerHTML='';
    var titulo=document.getElementById('calMesAno'); if(titulo) titulo.textContent = MESES[state.mes] + ' de ' + state.ano;
    var hoje = new Date(); var hojeDia = hoje.getDate(); var hojeMes = hoje.getMonth(); var hojeAno = hoje.getFullYear();
    var diasNoMes = new Date(state.ano, state.mes + 1, 0).getDate();
    for(var d=1; d<=diasNoMes; d++){
      (function(dia){
        var div=document.createElement('div');
        var temAula = agendaSalva.some(function(a){ return a.dia === dia && a.mes === state.mes && a.ano === state.ano; });
        var ehHoje = (dia===hojeDia && state.mes===hojeMes && state.ano===hojeAno);
        var passou = new Date(state.ano, state.mes, dia) < new Date(hojeAno, hojeMes, hojeDia);
        div.className='cal-day'+(ehHoje?' today':'')+(temAula?' has':'')+(passou?' passado':'');
        div.textContent=dia;
        div.addEventListener('click', function(){
          if(passou && !temAula){ alert('Esse dia já passou. Escolha um dia de hoje em diante.'); return; }
          state.dia=dia; renderCalendario();
        });
        g.appendChild(div);
      })(d);
    }
  }
  var bmPrev=document.getElementById('btnMesPrev'); if(bmPrev) bmPrev.addEventListener('click', function(){ state.mes--; if(state.mes<0){ state.mes=11; state.ano--; } renderCalendario(); });
  var bmNext=document.getElementById('btnMesNext'); if(bmNext) bmNext.addEventListener('click', function(){ state.mes++; if(state.mes>11){ state.mes=0; state.ano++; } renderCalendario(); });
  var bsa=document.getElementById('btnSalvarAgenda'); if(bsa) bsa.addEventListener('click', function(){ var sel=document.getElementById('profAula'); var opt=sel ? sel.options[sel.selectedIndex] : null; var preco=opt ? Number(opt.dataset.preco||60) : 60; var nome=opt ? opt.textContent : 'Lekinho'; abrirPagamento(nome, preco); });
  document.querySelectorAll('[data-rec]').forEach(function(b){ b.addEventListener('click', function(){ state.recarga=Number(b.dataset.rec); document.querySelectorAll('[data-rec]').forEach(function(x){ x.classList.remove('sel'); }); b.classList.add('sel'); }); });
  var bcr=document.getElementById('btnConfirmRecarga'); if(bcr) bcr.addEventListener('click', function(){ state.creditos+=state.recarga; addExtrato('Recarga Pix', '+'+state.recarga+' créditos'); updateSaldo(); salvarTudo(); document.getElementById('modalRecarga').classList.remove('open'); alert('Recarga de '+state.recarga+' créditos confirmada!'); });
  var bvr=document.getElementById('btnVerCarteira'); if(bvr) bvr.addEventListener('click', function(){ var eb=document.getElementById('extratoBox'); if(eb) eb.style.display = eb.style.display==='none' ? 'block' : 'none'; renderExtrato(); });
  var brc=document.getElementById('btnRecarregar'); if(brc) brc.addEventListener('click', function(){ document.getElementById('modalRecarga').classList.add('open'); });
  var bci=document.getElementById('btnConfirmIndicar'); if(bci) bci.addEventListener('click', function(){ state.creditos+=10; addExtrato('Indicação +10', '+10 créditos'); updateSaldo(); salvarTudo(); document.getElementById('modalIndicar').classList.remove('open'); alert('Convite enviado! +10 créditos.'); });
  var bip=document.getElementById('btnIndicarPerfil'); if(bip) bip.addEventListener('click', function(){ document.getElementById('modalIndicar').classList.add('open'); });
  var bi=document.getElementById('btnIndicar'); if(bi) bi.addEventListener('click', function(){ document.getElementById('modalIndicar').classList.add('open'); });
  document.querySelectorAll('.btnIndicarSide').forEach(function(b){ b.addEventListener('click', function(){ document.getElementById('modalIndicar').classList.add('open'); }); });
  var bec=document.getElementById('btnEnviarChat'); if(bec) bec.addEventListener('click', function(){ var inp=document.getElementById('chatInput'); if(!inp || !inp.value.trim()) return; var box=document.getElementById('chatMsgs'); var b=document.createElement('div'); b.className='chat-bubble me'; b.textContent=inp.value; box.appendChild(b); inp.value=''; });
  var bs1=document.getElementById('linkSafety1'); if(bs1) bs1.addEventListener('click', function(e){ e.preventDefault(); document.getElementById('modalSafety').classList.add('open'); });
  var bs2=document.getElementById('linkSafety2'); if(bs2) bs2.addEventListener('click', function(e){ e.preventDefault(); document.getElementById('modalSafety').classList.add('open'); });
  var bst=document.getElementById('btnSafetyTop'); if(bst) bst.addEventListener('click', function(){ document.getElementById('modalSafety').classList.add('open'); });
  var bta=document.getElementById('btnTestarAlarme'); if(bta) bta.addEventListener('click', function(e){ e.preventDefault(); alert('Despertador testado! Sua aula é amanhã!'); });
  var btnN=document.getElementById('btnTestarNotif'); if(btnN) btnN.addEventListener('click', function(e){ e.preventDefault(); alert('Notificação teste: Sua aula é amanhã 05:30'); });
  var ban=document.getElementById('btnAtivarNotif'); if(ban) ban.addEventListener('click', function(){ if('Notification' in window) Notification.requestPermission().then(function(){ alert('Notificações ativadas!'); }); });
  var bf=document.getElementById('btnFace'); if(bf) bf.addEventListener('click', function(){ state.face=true; state.pct=100; var pl=document.getElementById('pctLabel'); if(pl) pl.textContent='100%'; var pb=document.getElementById('pctBar'); if(pb) pb.style.width='100%'; salvarTudo(); alert('Verificação facial feita! Agora 100%.'); });
  var bnot=document.getElementById('btnNotif'); if(bnot) bnot.addEventListener('click', function(){ alert('Você tem 1 notificação: Sua aula é amanhã 05:30 com Lekinho'); });
  var bcpix=document.getElementById('btnCopiarPix'); if(bcpix) bcpix.addEventListener('click', function(){ alert('Código Pix copiado: pagamento@aulae.com.br'); });
  var bcc=document.getElementById('btnCamCadastro'); if(bcc) bcc.addEventListener('click', function(){ var v=document.getElementById('camVideo'); if(v) v.style.display='block'; var bt=document.getElementById('btnTirarFoto'); if(bt) bt.classList.remove('hidden'); if(navigator.mediaDevices) navigator.mediaDevices.getUserMedia({video:true}).then(function(s){ state.stream=s; v.srcObject=s; }).catch(function(){ alert('Câmera bloqueada. Use Galeria.'); }); });
  var btf=document.getElementById('btnTirarFoto'); if(btf) btf.addEventListener('click', function(){ var v=document.getElementById('camVideo'); if(v && v.srcObject){ var canvas=document.createElement('canvas'); canvas.width=v.videoWidth; canvas.height=v.videoHeight; canvas.getContext('2d').drawImage(v,0,0); state.foto=canvas.toDataURL('image/jpeg'); var ab=document.getElementById('avatarCadastro'); if(ab) ab.innerHTML='<img src="'+state.foto+'" style="width:100%;height:100%;object-fit:cover;border-radius:50%">'; } alert('Foto tirada!'); if(state.stream) state.stream.getTracks().forEach(function(t){ t.stop(); }); if(v) v.style.display='none'; salvarTudo(); });
  var bfc=document.getElementById('btnFotoCadastro'); if(bfc) bfc.addEventListener('click', function(){ document.getElementById('fileFotoCadastro').click(); });
  var ffc=document.getElementById('fileFotoCadastro'); if(ffc) ffc.addEventListener('change', function(){ var file=ffc.files[0]; if(!file) return; var reader=new FileReader(); reader.onload=function(e){ state.foto=e.target.result; var ab=document.getElementById('avatarCadastro'); if(ab) ab.innerHTML='<img src="'+state.foto+'" style="width:100%;height:100%;object-fit:cover;border-radius:50%">'; salvarTudo(); }; reader.readAsDataURL(file); });
  var bp=document.getElementById('btnPublicar'); if(bp) bp.addEventListener('click', function(){ var t=document.getElementById('postText'); if(!t || !t.value.trim()){ alert('Escreva algo pra postar.'); return; } alert('Post publicado no Feed!'); t.value=''; });
  var bep=document.getElementById('btnEditarPerfil'); if(bep) bep.addEventListener('click', function(){ var box=document.getElementById('editPerfilBox'); if(box) box.style.display = box.style.display==='none' ? 'block' : 'none'; var en=document.getElementById('editNome'); if(en) en.value = state.nome; var eb=document.getElementById('editBio'); if(eb){ var meu=profs.find(function(p){ return p.nome===state.nome || p.nome.indexOf(state.nome)===0; }); if(meu) eb.value = meu.bio || ''; } });
  var bsp=document.getElementById('btnSalvarPerfil'); if(bsp) bsp.addEventListener('click', function(){ var novo=document.getElementById('editNome').value.trim(); if(novo){ state.nome=novo; var pn=document.getElementById('perfilNome'); if(pn) pn.textContent=novo; var ns=document.getElementById('nomeShow'); if(ns) ns.textContent=novo.split(' ')[0]; } var bio=document.getElementById('editBio'); if(bio){ var meu=profs.find(function(p){ return p.nome===state.nome; }); if(meu) meu.bio=bio.value.trim(); if(!meu && state.nome){ profs.push({ nome: state.nome, cat: 'Surf', cats: ['Surf'], preco: 50, nota: 5.0, somaNotas: 50, qtdNotas: 10, aulas: 0, local: 'Aracaju', emoji: '👤', bio: bio.value.trim(), depo: '' }); } } var file=document.getElementById('editFoto').files[0]; if(file){ var reader=new FileReader(); reader.onload=function(e){ state.foto=e.target.result; var pa=document.getElementById('perfilAvatar'); if(pa) pa.innerHTML='<img src="'+state.foto+'" style="width:100%;height:100%;object-fit:cover;border-radius:50%">'; salvarTudo(); renderProfs(); }; reader.readAsDataURL(file); } else { salvarTudo(); renderProfs(); } alert('Perfil atualizado! Sua descrição agora aparece em Buscar.'); var box=document.getElementById('editPerfilBox'); if(box) box.style.display='none'; });
  var bins=document.getElementById('btnInstall'); if(bins) bins.addEventListener('click', function(){ alert('No seu celular: 3 pontinhos do Chrome > Instalar app / Adicionar à tela inicial'); });

  // ATIVAÇÃO SUPABASE - SEM setInterval, SEM duplicata
  carregarProfessoresDoSupabase();
  document.addEventListener('click', function(){
    setTimeout(function(){ try { sincronizarComSupabase(); } catch(e){} }, 800);
  });
});