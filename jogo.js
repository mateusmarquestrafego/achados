const $ = id => document.getElementById(id);

const SALVO = 'achados-progresso';
let progresso = 0;
try { progresso = Math.min(Motor.FASES.length, +localStorage.getItem(SALVO) || 0); } catch {}
let fase, est, vagas, historia, ajudas, fim, vista = [], mundo = { s: 1, x: 0, y: 0 };
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- som simples, sem arquivos ---------- */
let audio;
function som(...notas) {
  try {
    audio ??= new AudioContext();
    notas.forEach((f, i) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .08;
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .16);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .17);
    });
  } catch {}
}

/* ---------- lista de fases ---------- */
function mostraMapa() {
  $('jogo').hidden = true; $('mapa').hidden = false; $('aviso').hidden = true;
  $('bilhetes').innerHTML = '';
  Motor.FASES.forEach((f, n) => {
    const b = document.createElement('button');
    b.className = 'bilhete'; b.disabled = n > progresso;
    b.innerHTML = `<b>${n + 1}</b><span>${f.nome}<em>${n < progresso ? 'Arrumada' : n === progresso ? 'Jogar agora' : ''}</em></span>${cenario(f.cena)}`;
    b.onclick = () => comeca(n);
    $('bilhetes').append(b);
  });
}

/* ---------- partida ---------- */
function comeca(n) {
  fase = Motor.monta(n, SEMENTES[n]);
  est = Motor.inicio(fase); vagas = fase.vagas; historia = []; fim = false;
  ajudas = { desfaz: 3, dica: 3, vaga: 1 };
  $('mapa').hidden = true; $('aviso').hidden = true; $('jogo').hidden = false;
  $('titulo').textContent = `${n + 1}. ${Motor.FASES[n].nome}`;
  $('sala').innerHTML = sala(Motor.FASES[n].cena); $('sala').className = '';
  // cada objeto cai no lugar no começo da fase
  vista = fase.itens.map(i => ({ luz: 0, cai: calmo ? 1 : -i.id * .012, treme: 0, mostra: 0 }));
  $('balcao').innerHTML = `<div class="guiche">${cenario(Motor.FASES[n].cena)}<div></div></div>`.repeat(3);
  ajusta(); pinta();
  if (n === 0 && !progresso) avisa('Bem-vindo ao balcão', 'Cada passageiro procura três coisas. Toque no que está por cima da pilha e combina com um pedido. O resto vai para a estante, que tem poucas vagas.', [['Abrir o balcão', () => {}]]);
}
function ajusta() {
  const r = $('mesa').getBoundingClientRect(), a = $('app').getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2.5);
  for (const [c, q] of [[$('pilha'), r], [$('efeitos'), a]]) { c.width = q.width * d; c.height = q.height * d; }
  const s = Math.min(r.width / (Motor.W + 6), r.height / (Motor.H + 6));
  mundo = { d, s, x: (r.width - Motor.W * s) / 2, y: (r.height - Motor.H * s) / 2 };
  acorda();
}
addEventListener('resize', () => { if (!$('jogo').hidden) ajusta(); });

// posição do objeto na página
function onde(id) {
  const r = $('mesa').getBoundingClientRect(), i = fase.itens[id];
  return { x: r.left + mundo.x + i.x * mundo.s, y: r.top + mundo.y + i.y * mundo.s };
}
const centro = e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
let guardados = 0;
function pinta() {
  acorda();
  est.balcao.forEach((b, i) => {
    const velho = $('balcao').children[i].lastElementChild, chave = b ? String(b.p) : '';
    if (velho.dataset.p !== chave) {
      const novo = document.createElement('div');
      novo.dataset.p = chave;
      if (b) {
        const g = Motor.GRUPOS[b.g];
        novo.className = 'pessoa';
        novo.innerHTML = `<div class="pedido"><strong>${g.pista}</strong><div class="icones">${g.itens.map(objeto).join('')}</div><div class="pontos"><i></i><i></i><i></i></div></div><img alt="">`;
        pessoa((b.p + fase.n * 3) % 60, novo.lastElementChild);
      }
      velho.replaceWith(novo);
    }
    if (b) $('balcao').children[i].querySelectorAll('.pontos i').forEach((p, k) => p.classList.toggle('ok', k < 3 - b.falta));
  });
  $('vagas').innerHTML = Array.from({ length: vagas }, (_, i) =>
    `<div class="lugar${i >= guardados && i < est.prateleira.length ? ' novo' : ''}">${i < est.prateleira.length ? objeto(fase.itens[est.prateleira[i]].t) : ''}</div>`).join('');
  guardados = est.prateleira.length;
  $('estante').classList.toggle('quase', guardados === vagas - 1);
  $('rotulo').textContent = `Estante: ${est.prateleira.length} de ${vagas}`;
  $('estante').classList.toggle('cheia', est.prateleira.length >= vagas);
  const espera = fase.fila.length - est.prox;
  $('fila').textContent = espera ? `${espera} na fila` : 'Últimos da fila';
  for (const k in ajudas) {
    $(k).querySelector('b').textContent = `(${ajudas[k]})`;
    $(k).disabled = !ajudas[k] || (k === 'desfaz' && !historia.length);
  }
}

/* ---------- desenho da pilha e efeitos ---------- */
let rodando = false, antesT = 0, voos = [], brilhos = [];
function acorda() { if (!rodando) { rodando = true; antesT = performance.now(); requestAnimationFrame(quadro); } }
function quadro(agora) {
  const dt = Math.min(.05, (agora - antesT) / 1000); antesT = agora;
  if (!fase || $('jogo').hidden) { rodando = false; voos = []; brilhos = []; $('efeitos').getContext('2d').clearRect(0, 0, 9999, 9999); return; }
  let vivo = false;
  const c = $('pilha').getContext('2d'), { d, s, x: mx, y: my } = mundo;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height);
  for (const i of fase.itens) {
    if (est.fora[i.id]) continue;
    const v = vista[i.id], alvo = Motor.livre(fase, est, i.id) ? 1 : 0;
    if (v.cai < 1) { v.cai = Math.min(1, v.cai + dt * 3); vivo = true; }
    if (v.cai < 0) continue;
    if (v.luz !== alvo) { v.luz = alvo > v.luz ? Math.min(1, v.luz + dt * 5) : alvo; vivo = true; }
    if (v.treme > 0) { v.treme = Math.max(0, v.treme - dt * 3); vivo = true; }
    if (v.mostra > 0) { v.mostra = Math.max(0, v.mostra - dt); vivo = true; }
    const queda = 1 - v.cai, salto = alvo ? Math.sin(v.luz * Math.PI) * .1 : 0;
    const e = s * d * i.esc * (1 + salto + (v.mostra ? Math.abs(Math.sin(v.mostra * 6)) * .3 : 0));
    c.setTransform(e, 0, 0, e, (mx + (i.x + Math.sin(v.treme * 22) * 5 * v.treme) * s) * d, (my + (i.y - queda * queda * 460) * s) * d);
    c.rotate(i.rot * Math.PI / 180);
    const w = 80 * LADO / (LADO - 2 * MARGEM), sp = SPRITES[i.t];
    if (v.luz < 1) c.drawImage(sp.escuro, -w / 2, -w / 2, w, w);
    if (v.luz > 0) { c.globalAlpha = v.luz; c.drawImage(sp.claro, -w / 2, -w / 2, w, w); c.globalAlpha = 1; }
  }
  const f = $('efeitos').getContext('2d');
  f.setTransform(1, 0, 0, 1, 0, 0); f.clearRect(0, 0, f.canvas.width, f.canvas.height);
  voos = voos.filter(o => {
    o.t += dt / o.dur;
    if (o.t < 0) return true;
    const t = Math.min(1, o.t), k = t * t * (3 - 2 * t);
    const x = o.a.x + (o.b.x - o.a.x) * k + Math.sin(k * Math.PI) * o.curva, y = o.a.y + (o.b.y - o.a.y) * k - Math.sin(k * Math.PI) * 50;
    const w = 92 * (1 + Math.sin(k * Math.PI) * .35 - k * .5);
    f.setTransform(d, 0, 0, d, x * d, y * d); f.rotate(o.giro * (1 - k)); f.drawImage(SPRITES[o.tipo].claro, -w / 2, -w / 2, w, w);
    if (o.t >= 1) { o.fim?.(); return false; }
    return true;
  });
  brilhos = brilhos.filter(b => {
    b.v -= dt * 1.7; if (b.v <= 0) return false;
    b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 420 * dt;
    f.setTransform(d, 0, 0, d, b.x * d, b.y * d); f.rotate(b.v * 5); f.globalAlpha = Math.min(1, b.v * 2); f.fillStyle = b.cor;
    f.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? b.r * .4 : b.r; f.lineTo(Math.cos(k * Math.PI / 4) * r, Math.sin(k * Math.PI / 4) * r); } f.fill(); f.globalAlpha = 1;
    return true;
  });
  if (vivo || voos.length || brilhos.length) requestAnimationFrame(quadro); else rodando = false;
}
function naTela(p) { const a = $('app').getBoundingClientRect(); return { x: p.x - a.left, y: p.y - a.top }; }
function estoura(p, n, forca = 170) {
  if (calmo) return;
  for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, v = forca * (.4 + Math.random()); brilhos.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, v: .6 + Math.random() * .5, r: 4 + Math.random() * 6, cor: ['#ffd45c', '#fff6d8', '#ff8fb0', '#7fe0c0'][k % 4] }); }
  acorda();
}
function voa(tipo, de, para, chegou, atraso = 0) {
  if (calmo) return chegou?.();
  voos.push({ tipo, a: naTela(de), b: naTela(para), t: -atraso, dur: .36, curva: (Math.random() - .5) * 70, giro: (Math.random() - .5) * 1.4, fim: chegou });
  acorda();
}

function joga(id) {
  const antes = Motor.copia(est), origem = onde(id);
  const lugares = [...$('vagas').children].map(centro);
  const ev = Motor.pega(fase, est, id, vagas);
  if (!ev) return;
  historia.push(antes);
  let saiu = false;
  ev.forEach(e => {
    if (e.tipo === 'guarda') voa(fase.itens[id].t, origem, lugares[est.prateleira.length - 1]);
    if (e.tipo === 'entrega') {
      const g = $('balcao').children[e.balcao], p = centro(g);
      voa(fase.itens[e.id].t, e.de === 'pilha' ? origem : lugares[antes.prateleira.indexOf(e.id)], p, () => {
        estoura(naTela(p), 7);
        const q = g.lastElementChild; q.classList.remove('oba'); void q.offsetWidth; q.classList.add('oba');
      }, e.de === 'pilha' ? 0 : .25);
    }
    if (e.tipo === 'sai') saiu = true;
  });
  estoura(naTela(origem), 4, 90); navigator.userActivation?.hasBeenActive && navigator.vibrate?.(8);
  ev[0].tipo === 'guarda' ? som(260) : saiu ? som(523, 659, 784) : som(440, 554);
  pinta(); confere();
}
function confere() {
  if (Motor.venceu(est)) {
    fim = true;
    progresso = Math.max(progresso, fase.n + 1);
    try { localStorage.setItem(SALVO, progresso); } catch {}
    som(523, 659, 784, 1047);
    $('sala').className = 'limpa';
    const m = naTela(centro($('mesa')));
    for (let k = 0; k < 6; k++) setTimeout(() => estoura({ x: m.x + (Math.random() - .5) * 260, y: m.y + (Math.random() - .5) * 260 }, 16, 230), 350 + k * 170);
    const ultima = fase.n + 1 >= Motor.FASES.length;
    setTimeout(() => avisa('Sala arrumada!', `${fase.fila.length} passageiros foram embora felizes.`,
      ultima ? [['Ver as fases', mostraMapa]] : [['Próxima fase', () => comeca(fase.n + 1)], ['Ver as fases', mostraMapa]]), 1700);
  } else if (Motor.travou(fase, est, vagas)) {
    fim = true; som(300, 220);
    const op = [];
    if (ajudas.vaga) op.push(['Abrir +1 vaga', maisVaga]);
    if (ajudas.desfaz) op.push(['Desfazer a última', desfaz]);
    op.push(['Recomeçar a fase', () => comeca(fase.n)]);
    setTimeout(() => avisa('A estante lotou', 'Nenhum objeto livre combina com os pedidos de agora.', op), 350);
  }
}
function avisa(t, p, botoes) {
  $('cartao').innerHTML = `<h2>${t}</h2><p>${p}</p>`;
  botoes.forEach(([nome, fn], i) => {
    const b = document.createElement('button');
    b.className = 'acao' + (i ? ' leve' : ''); b.textContent = nome;
    b.onclick = () => { $('aviso').hidden = true; fn(); };
    $('cartao').append(b);
  });
  $('aviso').hidden = false; $('cartao').querySelector('button').focus();
}

/* ---------- ajudas (grátis no protótipo) ---------- */
function desfaz() {
  if (!ajudas.desfaz || !historia.length) return;
  ajudas.desfaz--; est = historia.pop(); fim = false; pinta();
}
function maisVaga() {
  if (!ajudas.vaga) return;
  ajudas.vaga--; vagas++; fim = false; pinta();
}
function dica() {
  if (!ajudas.dica || fim) return;
  const cam = Motor.resolve(fase, est, vagas);
  if (!cam) return avisa('Sem saída por aqui', 'Não achei um caminho a partir deste ponto. Desfaça algumas jogadas ou abra mais uma vaga.', [['Entendi', () => {}]]);
  ajudas.dica--; pinta();
  vista[cam[0]].mostra = 2.1; acorda();
}
$('desfaz').onclick = desfaz; $('vaga').onclick = maisVaga; $('dica').onclick = dica; $('voltar').onclick = mostraMapa;

/* ---------- toque: prefere o objeto livre mais perto do dedo ---------- */
$('mesa').addEventListener('pointerdown', ev => {
  if (fim) return;
  const r = $('mesa').getBoundingClientRect();
  const x = (ev.clientX - r.left - mundo.x) / mundo.s, y = (ev.clientY - r.top - mundo.y) / mundo.s;
  const perto = fase.itens.filter(i => !est.fora[i.id]).map(i => ({ i, d: Math.hypot(i.x - x, i.y - y) / i.esc })).filter(o => o.d < 38).sort((a, b) => a.d - b.d);
  if (!perto.length) return;
  const alvo = perto.find(o => Motor.livre(fase, est, o.i.id));
  const treme = ids => { ids.forEach(id => { vista[id].treme = 1; }); acorda(); };
  if (!alvo) { som(150); return treme(perto[0].i.acima.filter(b => !est.fora[b])); }
  if (Motor.quer(est, alvo.i.g) < 0 && est.prateleira.length >= vagas) { som(150); return treme([alvo.i.id]); }
  joga(alvo.i.id);
});
preparaObjetos().then(mostraMapa);
