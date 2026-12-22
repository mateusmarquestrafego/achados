// Regras do Achados & Perdidos. Sem tela: roda no navegador e no Node (testes).
(function (root) {
  const W = 400, H = 470, COBRE = 47, POR_PESSOA = 3, NO_BALCAO = 3;

  // grupo -> objetos. Nenhum objeto pertence a dois grupos.
  const GRUPOS = {
    chuva:   { pista: 'Coisas de chuva',     itens: ['guardachuva', 'galocha', 'capa', 'sombrinha', 'chapeuchuva'] },
    musica:  { pista: 'Que faz música', itens: ['violao', 'tambor', 'corneta', 'maracas', 'radio'] },
    ler:     { pista: 'Algo para ler',       itens: ['livro', 'jornal', 'mapa', 'carta', 'pergaminho'] },
    comer:   { pista: 'Algo de comer',       itens: ['maca', 'sanduiche', 'bolo', 'banana', 'rosquinha'] },
    hora:    { pista: 'Que marca a hora',  itens: ['despertador', 'relogio', 'ampulheta', 'cuco', 'digital'] },
    brincar: { pista: 'Um brinquedo',        itens: ['piao', 'pipa', 'robo', 'urso', 'patinho'] },
    frio:    { pista: 'Contra o frio',       itens: ['gorro', 'cachecol', 'luva', 'meia', 'orelheira'] },
    planta:  { pista: 'Uma planta',          itens: ['cacto', 'girassol', 'broto', 'tulipa', 'bonsai'] }
  };

  // tamanho de cada objeto na pilha (padrão 1)
  const ESCALA = { violao: 1.35, guardachuva: 1.3, urso: 1.25, cuco: 1.25, bonsai: 1.2, sombrinha: 1.25, capa: 1.2, tambor: 1.15, girassol: 1.2, robo: 1.15, pipa: 1.15, maca: .85, relogio: .9, patinho: .9, rosquinha: .85, carta: .9, piao: .9 };

  // pessoas = tamanho da fila; cada uma quer 3 objetos do mesmo grupo
  const FASES = [
    { nome: 'Primeiro turno',    cena: 'serra',  pessoas: 10,  grupos: 4, vagas: 7 },
    { nome: 'Trem das nove',     cena: 'serra',  pessoas: 13,  grupos: 5, vagas: 7 },
    { nome: 'Neblina na linha',  cena: 'serra',  pessoas: 16, grupos: 6, vagas: 7 },
    { nome: 'Maré de malas',     cena: 'praia',  pessoas: 19, grupos: 6, vagas: 7 },
    { nome: 'Feriadão',          cena: 'praia',  pessoas: 22, grupos: 7, vagas: 7 },
    { nome: 'Areia no balcão',   cena: 'praia',  pessoas: 25, grupos: 7, vagas: 6 },
    { nome: 'Hora do rush',      cena: 'cidade', pessoas: 27, grupos: 8, vagas: 6 },
    { nome: 'Plataforma cheia',  cena: 'cidade', pessoas: 29, grupos: 8, vagas: 6 },
    { nome: 'Última chamada',    cena: 'cidade', pessoas: 31, grupos: 8, vagas: 6 },
    { nome: 'Trem noturno',      cena: 'cidade', pessoas: 33, grupos: 8, vagas: 6 }
  ];

  function sorteador(s) {
    return () => {
      s = (s + 0x6D2B79F5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function embaralha(a, r) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  function monta(n, semente) {
    const f = FASES[n], r = sorteador(semente);
    const gs = embaralha(Object.keys(GRUPOS), r).slice(0, f.grupos);
    const fila = embaralha(Array.from({ length: f.pessoas }, (_, i) => gs[i % gs.length]), r);
    const tipos = [];
    fila.forEach(g => { for (let k = 0; k < POR_PESSOA; k++) tipos.push({ g, t: GRUPOS[g].itens[Math.floor(r() * GRUPOS[g].itens.length)] }); });
    embaralha(tipos, r);
    // cada objeto cai no ponto mais folgado entre alguns sorteados: pilha cheia e natural
    const itens = [];
    tipos.forEach((t, id) => {
      const esc = (ESCALA[t.t] || 1) * (.94 + r() * .16), recentes = itens.slice(-34);
      let melhor = null;
      for (let k = 0; k < 14; k++) {
        const x = 34 + r() * (W - 68), y = 36 + r() * (H - 72);
        const d = Math.min(999, ...recentes.map(o => Math.hypot(o.x - x, o.y - y)));
        if (!melhor || d > melhor.d) melhor = { x, y, d };
      }
      itens.push({ id, ...t, esc, x: melhor.x, y: melhor.y, rot: Math.round((r() - .5) * 56) });
    });
    itens.forEach(a => {
      a.acima = itens.filter(b => b.id > a.id && Math.hypot(a.x - b.x, a.y - b.y) < COBRE * (a.esc + b.esc) / 2).map(b => b.id);
    });
    return { n, semente, vagas: f.vagas, itens, fila };
  }

  // estado: fora[id], prateleira [ids], balcao [{g, falta, p}], prox
  function inicio(fase) {
    const e = { fora: new Uint8Array(fase.itens.length), prateleira: [], balcao: [], prox: 0, restam: fase.itens.length };
    for (let i = 0; i < NO_BALCAO; i++) e.balcao.push(chama(fase, e));
    return e;
  }
  function chama(fase, e) {
    return e.prox < fase.fila.length ? { g: fase.fila[e.prox], falta: POR_PESSOA, p: e.prox++ } : null;
  }
  const copia = e => ({ fora: e.fora.slice(), prateleira: e.prateleira.slice(), balcao: e.balcao.map(b => b && { ...b }), prox: e.prox, restam: e.restam });
  const livre = (fase, e, id) => !e.fora[id] && fase.itens[id].acima.every(b => e.fora[b]);
  const quer = (e, g) => e.balcao.findIndex(b => b && b.g === g);

  // Devolve a lista de acontecimentos (para animar) ou null se a jogada não vale.
  function pega(fase, e, id, vagas) {
    if (!livre(fase, e, id)) return null;
    const g = fase.itens[id].g, ev = [];
    const b = quer(e, g);
    if (b < 0 && e.prateleira.length >= vagas) return null;
    e.fora[id] = 1; e.restam--;
    if (b < 0) { e.prateleira.push(id); return [{ tipo: 'guarda', id }]; }
    const entrega = (item, i, de) => {
      ev.push({ tipo: 'entrega', id: item, balcao: i, de });
      if (--e.balcao[i].falta === 0) {
        ev.push({ tipo: 'sai', balcao: i });
        e.balcao[i] = chama(fase, e);
        if (e.balcao[i]) ev.push({ tipo: 'chega', balcao: i });
      }
    };
    entrega(id, b, 'pilha');
    for (let achou = true; achou;) {
      achou = false;
      for (let k = 0; k < e.prateleira.length; k++) {
        const i = quer(e, fase.itens[e.prateleira[k]].g);
        if (i >= 0) { entrega(e.prateleira.splice(k, 1)[0], i, 'prateleira'); achou = true; break; }
      }
    }
    return ev;
  }
  const venceu = e => e.restam === 0 && e.prateleira.length === 0;
  function travou(fase, e, vagas) {
    if (venceu(e) || e.prateleira.length < vagas) return false;
    return !fase.itens.some(i => livre(fase, e, i.id) && quer(e, i.g) >= 0);
  }

  // Busca em profundidade. Entregar direto nunca atrapalha; só o que guardar é escolha.
  function resolve(fase, e0, vagas, limite = 4000) {
    const visto = new Set(); let nos = 0;
    function abre(e, id, s) {
      for (const b of fase.itens[id].acima) if (!e.fora[b] && !s.has(b)) { s.add(b); abre(e, b, s); }
      return s;
    }
    function busca(e, cam) {
      if (++nos > limite) return null;
      e = copia(e); cam = cam.slice();
      for (let mudou = true; mudou;) {
        mudou = false;
        for (const it of fase.itens) if (quer(e, it.g) >= 0 && livre(fase, e, it.id)) { pega(fase, e, it.id, vagas); cam.push(it.id); mudou = true; }
      }
      if (venceu(e)) return cam;
      if (e.prateleira.length >= vagas) return null;
      const chave = e.fora.join('');
      if (visto.has(chave)) return null;
      visto.add(chave);
      const nota = new Map();
      for (const it of fase.itens) if (!e.fora[it.id] && quer(e, it.g) >= 0) {
        const s = abre(e, it.id, new Set());
        for (const b of s) if (livre(fase, e, b)) nota.set(b, Math.min(nota.get(b) ?? 99, s.size));
      }
      for (const [id] of [...nota].sort((a, b) => a[1] - b[1]).slice(0, 5)) {
        const f = copia(e);
        pega(fase, f, id, vagas);
        const ok = busca(f, cam.concat(id));
        if (ok) return ok;
        if (nos > limite) return null;
      }
      return null;
    }
    return busca(e0, []);
  }

  const api = { W, H, GRUPOS, FASES, monta, inicio, copia, livre, quer, pega, venceu, travou, resolve, sorteador };
  if (typeof module !== 'undefined') module.exports = api; else root.Motor = api;
})(typeof window !== 'undefined' ? window : globalThis);
