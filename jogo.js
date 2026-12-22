const $ = id => document.getElementById(id);
$('simbolos').innerHTML = SIMBOLOS;

const SALVO = 'achados-progresso';
let progresso = 0;
try { progresso = Math.min(Motor.FASES.length, +localStorage.getItem(SALVO) || 0); } catch {}
let fase, est, vagas, historia, ajudas, fim;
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
    b.innerHTML = `<b>${n + 1}</b><span>${f.nome}</span><em>${n < progresso ? 'Feita' : n === progresso ? 'Jogar' : ''}</em>`;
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
  $('vista').innerHTML = cenario(Motor.FASES[n].cena);
  $('pilha').innerHTML = fase.itens.map(i =>
    `<div class="obj" data-id="${i.id}" style="left:${i.x}px;top:${i.y}px;z-index:${i.id};rotate:${i.rot}deg">${objeto(i.t)}</div>`).join('');
  $('balcao').innerHTML = '<div></div><div></div><div></div>';
  ajusta(); pinta();
  if (n === 0 && !progresso) avisa('Bem-vindo ao balcão', 'Cada passageiro procura três coisas. Toque nos objetos claros que combinam com o pedido. O que ninguém pediu ainda vai para a estante, e ela tem poucas vagas.', [['Abrir o balcão', () => {}]]);
}
function ajusta() {
  const m = $('mesa').getBoundingClientRect();
  const s = Math.min(m.width / (Motor.W + 28), m.height / (Motor.H + 10));
  $('pilha').style.transform = `scale(${s}) translate(-50%,-50%)`;
}
addEventListener('resize', () => { if (!$('jogo').hidden) ajusta(); });

const el = id => $('pilha').querySelector(`[data-id="${id}"]`);
function pinta() {
  fase.itens.forEach(i => {
    const d = el(i.id);
    d.hidden = !!est.fora[i.id];
    d.classList.toggle('preso', !Motor.livre(fase, est, i.id));
  });
  est.balcao.forEach((b, i) => {
    const velho = $('balcao').children[i], chave = b ? String(b.p) : '';
    if (velho.dataset.p !== chave) {
      const novo = document.createElement('div');
      novo.dataset.p = chave;
      if (b) {
        const g = Motor.GRUPOS[b.g];
        novo.className = 'pessoa';
        novo.innerHTML = `<div class="pedido"><strong>${g.pista}</strong><div>${g.itens.map(objeto).join('')}</div><div class="pontos"><i></i><i></i><i></i></div></div>${passageiro(b.p + fase.n * 3)}`;
      }
      velho.replaceWith(novo);
    }
    if (b) $('balcao').children[i].querySelectorAll('.pontos i').forEach((p, k) => p.classList.toggle('ok', k < 3 - b.falta));
  });
  $('vagas').innerHTML = Array.from({ length: vagas }, (_, i) =>
    `<div class="lugar">${i < est.prateleira.length ? objeto(fase.itens[est.prateleira[i]].t) : ''}</div>`).join('');
  $('rotulo').textContent = `Estante: ${est.prateleira.length} de ${vagas}`;
  $('estante').classList.toggle('cheia', est.prateleira.length >= vagas);
  const espera = fase.fila.length - est.prox;
  $('fila').textContent = espera ? `${espera} na fila` : 'Últimos da fila';
  for (const k in ajudas) {
    $(k).querySelector('b').textContent = `(${ajudas[k]})`;
    $(k).disabled = !ajudas[k] || (k === 'desfaz' && !historia.length);
  }
}

function voa(tipo, de, para) {
  if (calmo) return;
  const d = document.createElement('div');
  d.className = 'voa'; d.innerHTML = objeto(tipo); document.body.append(d);
  const c = r => `translate(${r.left + r.width / 2}px,${r.top + r.height / 2}px)`;
  d.animate([{ transform: c(de) }, { transform: c(para) + ' scale(.6)' }], { duration: 280, easing: 'ease-in-out' }).onfinish = () => d.remove();
}

function joga(id) {
  const antes = Motor.copia(est), origem = el(id).getBoundingClientRect();
  const lugares = [...$('vagas').children].map(x => x.getBoundingClientRect());
  const ev = Motor.pega(fase, est, id, vagas);
  if (!ev) return;
  historia.push(antes);
  let saiu = false;
  ev.forEach(e => {
    if (e.tipo === 'guarda') voa(fase.itens[id].t, origem, lugares[est.prateleira.length - 1]);
    if (e.tipo === 'entrega') voa(fase.itens[e.id].t, e.de === 'pilha' ? origem : lugares[antes.prateleira.indexOf(e.id)], $('balcao').children[e.balcao].getBoundingClientRect());
    if (e.tipo === 'sai') saiu = true;
  });
  ev[0].tipo === 'guarda' ? som(260) : saiu ? som(523, 659, 784) : som(440, 554);
  pinta(); confere();
}
function confere() {
  if (Motor.venceu(est)) {
    fim = true;
    progresso = Math.max(progresso, fase.n + 1);
    try { localStorage.setItem(SALVO, progresso); } catch {}
    som(523, 659, 784, 1047);
    const ultima = fase.n + 1 >= Motor.FASES.length;
    setTimeout(() => avisa('Balcão vazio!', `${fase.fila.length} passageiros foram embora felizes.`,
      ultima ? [['Ver as fases', mostraMapa]] : [['Próxima fase', () => comeca(fase.n + 1)], ['Ver as fases', mostraMapa]]), 450);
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
  const d = el(cam[0]); d.classList.add('mostra'); setTimeout(() => d.classList.remove('mostra'), 1800);
}
$('desfaz').onclick = desfaz; $('vaga').onclick = maisVaga; $('dica').onclick = dica; $('voltar').onclick = mostraMapa;

/* ---------- toque: prefere o objeto livre mais perto do dedo ---------- */
$('mesa').addEventListener('pointerdown', ev => {
  if (fim) return;
  const r = $('pilha').getBoundingClientRect(), s = r.width / Motor.W;
  const x = (ev.clientX - r.left) / s, y = (ev.clientY - r.top) / s;
  const perto = fase.itens.filter(i => !est.fora[i.id]).map(i => ({ i, d: Math.hypot(i.x - x, i.y - y) })).filter(o => o.d < 38).sort((a, b) => a.d - b.d);
  if (!perto.length) return;
  const alvo = perto.find(o => Motor.livre(fase, est, o.i.id));
  const treme = ids => ids.forEach(id => { const d = el(id); d.classList.remove('treme'); void d.offsetWidth; d.classList.add('treme'); });
  if (!alvo) { som(150); return treme(perto[0].i.acima.filter(b => !est.fora[b])); }
  if (Motor.quer(est, alvo.i.g) < 0 && est.prateleira.length >= vagas) { som(150); return treme([alvo.i.id]); }
  joga(alvo.i.id);
});
mostraMapa();
