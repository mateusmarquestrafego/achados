// node testes/fases.js          -> confere as sementes de sementes.js
// node testes/fases.js --gerar  -> procura sementes novas e grava sementes.js
const fs = require('fs'), path = require('path');
const M = require('../engine.js');
const ARQ = path.join(__dirname, '..', 'sementes.js');

// Jogador distraído: entrega quando dá, senão guarda qualquer objeto livre.
function distraido(fase, vagas, r) {
  const e = M.inicio(fase);
  while (!M.venceu(e)) {
    const livres = fase.itens.filter(i => M.livre(fase, e, i.id));
    const bons = livres.filter(i => M.quer(e, i.t) >= 0);
    if (!bons.length && e.prateleira.length >= vagas) return false;
    const op = bons.length ? bons : livres;
    M.pega(fase, e, op[Math.floor(r() * op.length)].id, vagas);
  }
  return true;
}
const taxa = (fase, vagas) => { const r = M.sorteador(7); let v = 0; for (let i = 0; i < 200; i++) v += distraido(fase, vagas, r); return v / 200; };

// repete a solução do zero, jogada por jogada
function prova(fase, cam) {
  const e = M.inicio(fase);
  for (const id of cam) if (!M.pega(fase, e, id, fase.vagas)) return false;
  return M.venceu(e);
}

if (process.argv.includes('--gerar')) {
  const alvo = [.9, .7, .5, .4, .3, .2, .15, .1, .07, .05];
  const out = M.FASES.map((f, n) => {
    let melhor = null;
    for (let s = 1; s <= 90; s++) {
      const fase = M.monta(n, n * 1000 + s);
      const t = taxa(fase, fase.vagas), d = Math.abs(t - alvo[n]);
      if (melhor && d >= melhor.d) continue;
      if (M.resolve(fase, M.inicio(fase), fase.vagas)) melhor = { s: fase.semente, d };
    }
    if (!melhor) throw new Error('sem solução para a fase ' + (n + 1));
    return melhor.s;
  });
  fs.writeFileSync(ARQ, `// Gerado por testes/fases.js --gerar. Todas com solução comprovada.\nvar SEMENTES = ${JSON.stringify(out)};\nif (typeof module !== 'undefined') module.exports = SEMENTES;\n`);
}

let falhas = 0;
// dois passageiros querem violão: um violão para cada
{
  const mini = { itens: ['violao', 'violao'].map((t, id) => ({ id, t, acima: [] })), fila: [['violao', 'mapa', 'bolo'], ['violao', 'livro', 'urso']] };
  const e = M.inicio(mini); M.pega(mini, e, 0, 7); M.pega(mini, e, 1, 7);
  const ok = e.balcao[0].falta === 2 && e.balcao[1].falta === 2 && !e.prateleira.length;
  if (!ok) falhas++;
  console.log((ok ? 'OK   ' : 'FALHA') + ' um violão para cada passageiro');
}
const { DESENHOS } = new Function(fs.readFileSync(path.join(__dirname, '..', 'arte.js'), 'utf8') + ';return { DESENHOS }')();
for (const g of Object.values(M.GRUPOS)) for (const t of g.itens) if (!DESENHOS[t]) { falhas++; console.log('FALTA DESENHO', t); }
require(ARQ).forEach((s, n) => {
  const fase = M.monta(n, s), cam = M.resolve(fase, M.inicio(fase), fase.vagas);
  const ok = !!cam && prova(fase, cam);
  if (!ok) falhas++;
  console.log(`${ok ? 'OK   ' : 'FALHA'} fase ${n + 1}: ${fase.itens.length} objetos, ${fase.vagas} vagas, distraído vence ${(taxa(fase, fase.vagas) * 100).toFixed(0)}%`);
});
process.exit(falhas ? 1 : 0);
