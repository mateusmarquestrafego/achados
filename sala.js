// Salas ilustradas e volume dos objetos. Tudo desenhado aqui, sem imagens externas.

/* ---------- volume: luz em cima à esquerda, sombra embaixo à direita ---------- */
const LADO = 176, MARGEM = 22;   // px do sprite; a margem guarda a sombra
const SPRITES = {}, ICONES = {}, GENTE = {};
const novaTela = (w, h = w) => Object.assign(document.createElement('canvas'), { width: w, height: h });
function carrega(svg) {
  return new Promise((ok, erro) => {
    const i = new Image(); i.onload = () => ok(i); i.onerror = erro;
    i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}
function volume(img, w, h, m, forca = 1) {
  const c = novaTela(w, h), x = c.getContext('2d');
  x.drawImage(img, m, m, w - 2 * m, h - 2 * m);
  const fora = novaTela(w, h), f = fora.getContext('2d');
  f.fillRect(0, 0, w, h); f.globalCompositeOperation = 'destination-out'; f.drawImage(c, 0, 0);
  x.globalCompositeOperation = 'source-atop';
  const g = x.createLinearGradient(w * .2, 0, w * .75, h);
  g.addColorStop(0, `rgba(255,250,225,${.34 * forca})`); g.addColorStop(.45, 'rgba(255,240,210,0)'); g.addColorStop(1, `rgba(120,20,60,${.2 * forca})`);
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  const borda = (cor, blur, d) => { x.shadowColor = cor; x.shadowBlur = blur; x.shadowOffsetX = d; x.shadowOffsetY = d; x.drawImage(fora, 0, 0); };
  borda(`rgba(110,15,50,${.42 * forca})`, 10, -5);
  borda(`rgba(255,252,225,${.6 * forca})`, 5, 3);
  return c;
}
function sombra(c, escura) {
  const s = novaTela(c.width, c.height), x = s.getContext('2d');
  x.shadowColor = 'rgba(45,15,35,.55)'; x.shadowBlur = 11; x.shadowOffsetX = 3; x.shadowOffsetY = 8;
  x.drawImage(c, 0, 0);
  if (escura) { x.shadowColor = 'transparent'; x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(60,18,66,.36)'; x.fillRect(0, 0, s.width, s.height); }
  return s;
}
async function preparaObjetos() {
  await Promise.all(Object.entries(DESENHOS).map(async ([t, d]) => {
    const img = await carrega(`<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="-1 -1 66 66">${traco(d)}</svg>`);
    const c = volume(img, LADO, LADO, MARGEM);
    SPRITES[t] = { claro: sombra(c), escuro: sombra(c, true) };
    const p = novaTela(96); p.getContext('2d').drawImage(c, MARGEM - 4, MARGEM - 4, LADO - 2 * MARGEM + 8, LADO - 2 * MARGEM + 8, 0, 0, 96, 96);
    ICONES[t] = p.toDataURL();
  }));
}
const objeto = t => `<img src="${ICONES[t]}" alt="" draggable="false">`;
async function pessoa(n, img) {
  if (!GENTE[n]) {
    const svg = passageiro(n).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="252" ').replace(/#3b2a3a/g, '#4a2b33').replace('stroke-width="2.500"', 'stroke-width="1.800"')
      .replace('</g></svg>', '<g stroke="none" fill="#ff6f6f" opacity=".35"><circle cx="27" cy="43" r="4"/><circle cx="53" cy="43" r="4"/></g></g></svg>');
    GENTE[n] = volume(await carrega(svg), 240, 252, 0, .8).toDataURL();
  }
  img.src = GENTE[n];
}

/* ---------- salas de bagagem, uma por região ---------- */
const TEMAS = {
  serra:  { par: ['#d08b52', '#a9623a'], ripa: '#8f4f2e', chao: ['#8d5134', '#5b2f25'], linha: '#4a241d', movel: ['#a8643a', '#6e3a26'], tapete: ['#b83e4b', '#f0c36a', '#7d2536'], luz: '#ffd98a', mala: ['#4d8a78', '#c2553f', '#d9a441'] },
  praia:  { par: ['#bfe6e4', '#79bfc6'], ripa: '#5fa7b2', chao: ['#edcf9d', '#c0935f'], linha: '#a87b4b', movel: ['#fdf3df', '#cdb48e'], tapete: ['#ff8a66', '#fff1d0', '#d95f4c'], luz: '#fff2c0', mala: ['#ef7f6a', '#3d92a8', '#f4c04f'] },
  cidade: { par: ['#7a5a9c', '#48366f'], ripa: '#3a2b5c', chao: ['#54507f', '#2b2950'], linha: '#201e40', movel: ['#6a5a94', '#3b3163'], tapete: ['#2fa6a0', '#ffd45c', '#1b6c72'], luz: '#ffcf7a', mala: ['#e2586e', '#4c7fd6', '#f0a83c'] }
};
function mala(x, y, w, h, cor) {
  return `<g><path d="M${x + w * .35} ${y}v-8h${w * .3}v8" fill="none" stroke="#5a3324" stroke-width="5" stroke-linejoin="round"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${cor}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="url(#vol)"/>
    <path d="M${x + w * .2} ${y}v${h}M${x + w * .8} ${y}v${h}" stroke="#5a3324" stroke-width="6" opacity=".75"/>
    <path d="M${x + w * .2 - 4} ${y + h * .42}h8v9h-8zM${x + w * .8 - 4} ${y + h * .42}h8v9h-8z" fill="#ffd877"/>
    <circle cx="${x + w * .5}" cy="${y + h * .55}" r="${h * .19}" fill="#fff1d0" opacity=".85"/></g>`;
}
function sala(tema) {
  const t = TEMAS[tema];
  const deg = (id, c, h) => `<linearGradient id="${id}" x2="${h ? 1 : 0}" y2="${h ? 0 : 1}"><stop stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient>`;
  let ripas = '', tabuas = '';
  for (let i = 0; i <= 12; i++) ripas += `<path d="M${i * 34 - 4} 0v205" stroke="${t.ripa}" stroke-width="2" opacity=".5"/><path d="M${i * 34 - 1.500} 0v205" stroke="#fff" opacity=".13"/>`;
  for (let i = -9; i <= 9; i++) tabuas += `<path d="M${200 + i * 24} 215 ${200 + i * 62} 520" stroke="${t.linha}" stroke-width="2" opacity=".5"/>`;
  for (const y of [238, 270, 312, 368, 440]) tabuas += `<path d="M0 ${y}h400" stroke="${t.linha}" stroke-width="1.500" opacity=".28"/>`;
  const especial = {
    serra: `<g><path d="M270 84h104v132H270z" fill="#9a8f8c"/><path d="M270 84h104v132H270z" fill="url(#vol)"/><g fill="none" stroke="#6b6063" stroke-width="2"><path d="M270 110h104M270 136h22M352 136h22M270 162h22M352 162h22M270 188h22M352 188h22M300 84v26M340 84v26"/></g>
      <path d="M292 216v-54q30-32 60 0v54z" fill="#2b1518"/><path d="M322 214q-24-2-18-24 5 5 7 2 1-16 14-24-1 13 8 18 5 4 4-4 15 28-15 32z" fill="#ff8a2b"/><path d="M322 214q-11-3-7-15 6 0 8-9 11 18-1 24z" fill="#ffe07a"/><path d="M300 214h44" stroke="#5b2f1e" stroke-width="8" stroke-linecap="round"/><path d="M260 74h124v13H260z" fill="url(#movel)"/>
      <circle cx="322" cy="190" r="80" fill="url(#brilho)"/></g>`,
    praia: `<g><path d="M300 215 334 30q12-20 26 0l12 185z" fill="#fff"/><path d="M300 215 334 30q12-20 26 0l12 185z" fill="url(#vol)"/><path d="m327 68 36 0 3 34-45 0zM316 128l52 0 2 32-60 0z" fill="#ff8a66"/>
      <path d="M262 215q-6-46 14-86 18 40 12 86z" fill="#3d92a8"/><path d="M262 215q-6-46 14-86 18 40 12 86z" fill="url(#vol)"/><path d="M276 134v80" stroke="#fff1d0" stroke-width="4"/><path d="M264 180h24" stroke="#ffd45c" stroke-width="6"/></g>`,
    cidade: `<g><rect x="266" y="60" width="106" height="156" rx="10" fill="#d9475f"/><rect x="266" y="60" width="106" height="156" rx="10" fill="url(#vol)"/><rect x="276" y="86" width="60" height="88" rx="5" fill="#ffe9b0"/><path d="M276 108h60M276 130h60M276 152h60" stroke="#a8604a" stroke-width="3"/>
      <g stroke-width="9" stroke-linecap="round"><path d="M285 95v5M314 117v5M328 139v5" stroke="#36a79a"/><path d="M299 95v5M285 117v5M314 139v5" stroke="#f0883c"/><path d="M314 95v5M328 117v5M299 139v5" stroke="#6a78e0"/></g><rect x="344" y="92" width="18" height="30" rx="3" fill="#3a2350"/><path d="M349 134h8" stroke="#ffd45c" stroke-width="5"/><rect x="280" y="184" width="52" height="18" rx="4" fill="#3a1830"/><path d="M280 72h78" stroke="#ffd45c" stroke-width="6" stroke-linecap="round"/><circle cx="306" cy="130" r="78" fill="url(#brilho)"/></g>`
  }[tema];
  return `<svg viewBox="0 0 400 520" preserveAspectRatio="xMidYMid slice"><defs>${deg('par', t.par)}${deg('chao', t.chao)}${deg('movel', t.movel)}
    <linearGradient id="vol" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".4"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3a1040" stop-opacity=".42"/></linearGradient>
    <radialGradient id="brilho"><stop stop-color="${t.luz}" stop-opacity=".75"/><stop offset="1" stop-color="${t.luz}" stop-opacity="0"/></radialGradient>
    <radialGradient id="canto" cy=".45" r=".75"><stop offset=".55" stop-color="#2a0d33" stop-opacity="0"/><stop offset="1" stop-color="#2a0d33" stop-opacity=".32"/></radialGradient></defs>
    <path d="M0 0h400v215H0z" fill="url(#par)"/>${ripas}
    <path d="M0 210h400v310H0z" fill="url(#chao)"/>${tabuas}<path d="M0 200h400v14H0z" fill="url(#movel)"/><path d="M0 214h400v16H0z" fill="#2a0d33" opacity=".22"/>
    <ellipse cx="200" cy="388" rx="168" ry="92" fill="#2a0d33" opacity=".25"/><ellipse cx="200" cy="382" rx="166" ry="90" fill="${t.tapete[2]}"/><ellipse cx="200" cy="380" rx="156" ry="83" fill="${t.tapete[0]}"/><ellipse cx="200" cy="380" rx="128" ry="66" fill="none" stroke="${t.tapete[1]}" stroke-width="7" stroke-dasharray="16 9"/><ellipse cx="200" cy="380" rx="74" ry="36" fill="${t.tapete[1]}"/><ellipse cx="200" cy="380" rx="58" ry="27" fill="${t.tapete[2]}"/>
    <path d="M18 34h122v188H18z" fill="#2a0d33" opacity=".45"/><path d="M12 26h12v200H12zM134 26h12v200h-12z" fill="url(#movel)"/><path d="M8 84h142v11H8zM8 148h142v11H8zM8 22h142v11H8zM8 212h142v11H8z" fill="url(#movel)"/>
    ${mala(30, 50, 48, 34, t.mala[0])}${mala(86, 56, 40, 28, t.mala[1])}${mala(32, 114, 62, 34, t.mala[2])}${mala(36, 174, 42, 38, t.mala[1])}${mala(86, 180, 42, 32, t.mala[0])}
    <path d="M205 0v34" stroke="#3a2030" stroke-width="4"/><circle cx="205" cy="62" r="92" fill="url(#brilho)"/><path d="M178 56q4-26 27-26t27 26z" fill="${t.mala[1]}"/><path d="M178 56q4-26 27-26t27 26z" fill="url(#vol)"/><circle cx="205" cy="59" r="9" fill="#fff6d0"/>
    ${especial}
    <path d="M164 176h84v10h-84zM170 186h8v42h-8zM234 186h8v42h-8zM166 142h80v10h-80zM170 150h6v28h-6zM236 150h6v28h-6z" fill="url(#movel)"/>
    ${mala(8, 440, 84, 58, t.mala[1])}${mala(20, 402, 62, 36, t.mala[2])}${mala(318, 446, 76, 54, t.mala[0])}
    <path d="M0 0h400v520H0z" fill="url(#canto)"/></svg>`;
}
