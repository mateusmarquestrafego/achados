// Arte vetorial própria do Achados & Perdidos. Cada objeto cabe em 64x64.
const DESENHOS = {
  guardachuva: '<path d="M32 30v22a5 5 0 0 0 10 0" fill="none" stroke-width="4"/><path d="M5 33a27 25 0 0 1 54 0q-7-6-13.500 0-7-6-13.500 0-7-6-13.500 0-7-6-13.500 0z" fill="#e5484d"/><path d="M18.500 33q2-17 13.500-25 11 8 13.500 25-7-6-13.500 0-7-6-13.500 0z" fill="#ff8a80"/>',
  galocha: '<path d="M20 8h22v28l12 6q6 4 4 14H20z" fill="#f5b82e"/><path d="M20 8h22v8H20z" fill="#d98f0b"/><path d="M18 52h41v6H18z" fill="#8a5a12"/>',
  capa: '<path d="M22 14 8 30l8 8 4-4v24h24V34l4 4 8-8-14-16z" fill="#36b3a8"/><path d="M22 15a10 11 0 0 1 20 0l-10 9z" fill="#1f8c84"/><path d="M32 24v34" /><g fill="#fff"><circle cx="37" cy="34" r="2"/><circle cx="37" cy="44" r="2"/></g>',
  violao: '<path d="m36 28 16-20 5 4-16 20z" fill="#7a4a28"/><path d="M38 28c8 5 4 11 3 16-2 12-16 17-25 9s-6-22 5-25c6-1 10-6 17 0z" fill="#e08a3c"/><circle cx="29" cy="39" r="6" fill="#5b3318"/><path d="m18 46 7 6" stroke-width="4"/>',
  tambor: '<path d="M9 24v24c0 13 46 13 46 0V24z" fill="#4a7be0"/><ellipse cx="32" cy="24" rx="23" ry="9" fill="#fff3da"/><path d="m9 30 11 24 12-20 12 20 11-24" fill="none" stroke="#ffd45c" stroke-width="3"/><path d="m24 23 18-17M40 24 56 9" stroke-width="4"/>',
  corneta: '<path d="M8 28h30L56 12v40L38 36H8z" fill="#ffc93c"/><path d="M16 36v8q0 6 8 6t8-6v-8" fill="none" stroke-width="4"/><path d="M5 25v14" stroke-width="5"/><ellipse cx="56" cy="32" rx="4" ry="20" fill="#e09a14"/>',
  livro: '<path d="M12 10h36q5 0 5 5v40H17q-5 0-5-6z" fill="#8c5bd6"/><path d="M17 47h36v8H17q-5-1-5-4t5-4z" fill="#fff6e3"/><path d="m32 18 3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" fill="#ffd45c"/>',
  jornal: '<path d="M8 12h42v42H14q-6 0-6-6z" fill="#f4f1ea"/><path d="M50 22h7v26q0 6-6 6h-3z" fill="#d8d2c4"/><path d="M14 20h30" stroke-width="5"/><path d="M34 30h10M34 37h10M14 46h30" stroke="#8d8798"/><path d="M14 29h14v11H14z" fill="#9ec7e8"/>',
  mapa: '<path d="m6 14 17-5 18 5 17-5v41l-17 5-18-5-17 5z" fill="#cfe8a9"/><path d="m23 9 18 5v41l-18-5z" fill="#a9d684"/><path d="M12 42q10-16 20-8t18-14" fill="none" stroke="#e5484d" stroke-width="3" stroke-dasharray="4 5"/><path d="M50 14a5 5 0 0 1 5 6q-1 4-5 8-4-4-5-8a5 5 0 0 1 5-6z" fill="#e5484d"/>',
  maca: '<path d="M32 20c-9-7-23-2-23 14 0 13 11 26 23 21 12 5 23-8 23-21 0-16-14-21-23-14z" fill="#e2453f"/><path d="M32 20q-1-8 3-13" fill="none" stroke-width="4"/><path d="M36 13q8-9 17-4-6 9-17 4z" fill="#62b545"/><path d="M17 32q1-6 6-7" fill="none" stroke="#fff" stroke-width="4"/>',
  sanduiche: '<path d="M7 42h50v5q0 8-8 8H15q-8 0-8-8z" fill="#dda15e"/><path d="M5 38q5-6 9 0t9 0 9 0 9 0 9 0 9 0v5H5z" fill="#77c057"/><path d="M8 31h48v7H8z" fill="#e8604c"/><path d="M7 31c0-28 50-28 50 0z" fill="#eebb72"/><path d="M22 18h1M32 15h1M42 19h1M29 23h1" stroke="#fff6e3" stroke-width="3"/>',
  bolo: '<path d="M8 32 40 14q16 4 16 18v22H8z" fill="#fbe0b0"/><path d="M8 32 40 14q16 4 16 18z" fill="#ff9ec0"/><path d="M8 41h48v5H8z" fill="#e8608f"/><circle cx="38" cy="14" r="6" fill="#d92f4b"/>',
  despertador: '<path d="m18 50-6 8M46 50l6 8" stroke-width="5"/><circle cx="16" cy="15" r="8" fill="#ff8f5a"/><circle cx="48" cy="15" r="8" fill="#ff8f5a"/><circle cx="32" cy="34" r="22" fill="#ff6b4a"/><circle cx="32" cy="34" r="15" fill="#fffaf0"/><path d="M32 24v10l7 5" fill="none" stroke-width="3.500"/>',
  relogio: '<path d="M23 3h18l3 16H20zM20 45h24l-3 16H23z" fill="#3c6e8f"/><circle cx="32" cy="32" r="18" fill="#e8c15a"/><circle cx="32" cy="32" r="12" fill="#f3fbff"/><path d="M32 25v7h6" fill="none" stroke-width="3"/>',
  ampulheta: '<path d="M17 11h30q0 14-11 21 11 7 11 21H17q0-14 11-21-11-7-11-21z" fill="#dff3fb"/><path d="M22 20h20q-3 6-10 11-7-5-10-11zM20 53q2-10 12-13 10 3 12 13z" fill="#f2b84b"/><path d="M12 5h40v7H12zM12 52h40v7H12z" fill="#9a5b34"/>',
  piao: '<path d="M32 4v12" stroke-width="5"/><path d="M8 26q0-11 24-11t24 11q0 14-24 34Q8 40 8 26z" fill="#ef5da8"/><path d="M8 26q24 11 48 0-1 6-6 13-18 7-36 0-5-7-6-13z" fill="#ffd45c"/>',
  pipa: '<path d="M36 4 56 26 30 50 14 20z" fill="#38b6e8"/><path d="M36 4 30 50 14 20z" fill="#ffd45c"/><path d="m14 20 42 6M36 4l-6 46" /><path d="M30 50q-14-2-12 6t-12 4" fill="none" stroke-width="3"/><path d="m16 50 7 6-8 3z" fill="#e5484d"/>',
  robo: '<path d="M32 4v8" stroke-width="3"/><circle cx="32" cy="5" r="3" fill="#e5484d"/><rect x="14" y="11" width="36" height="22" rx="6" fill="#a9c0d3"/><circle cx="24" cy="22" r="5" fill="#ffe27a"/><circle cx="40" cy="22" r="5" fill="#ffe27a"/><rect x="18" y="35" width="28" height="18" rx="4" fill="#7f9cb5"/><path d="M12 38v10M52 38v10M25 55v4M39 55v4" stroke-width="6"/><path d="M26 44h12" stroke="#ffe27a" stroke-width="4"/>',
  gorro: '<circle cx="32" cy="10" r="7" fill="#fff"/><path d="M10 44q0-30 22-30t22 30z" fill="#3f8fd2"/><path d="m13 32 6-6 6 6 7-6 7 6 6-6 6 6" fill="none" stroke="#fff" stroke-width="3"/><rect x="6" y="42" width="52" height="13" rx="6" fill="#e9f3fb"/>',
  cachecol: '<path d="M20 8h13v36H20z" fill="#c23b52" transform="rotate(8 26 26)"/><path d="M12 12q0-7 7-7h26q7 0 7 7t-7 7H19q-7 0-7-7z" fill="#e2586e"/><path d="M33 17h15v36H33z" fill="#e2586e"/><path d="M33 27h15M33 37h15M18 26l13 2M17 35l13 2" stroke="#ffd9a0" stroke-width="4"/><path d="M35 53v6M40.500 53v6M46 53v6M17 45v5M22 46v5M27 46v5" stroke-width="3"/>',
  luva: '<path d="M20 44V22q0-14 13-14t13 14v6q6-8 11-4 4 4-3 11l-8 9z" fill="#5cb87a"/><rect x="17" y="43" width="32" height="14" rx="5" fill="#eaf7ec"/><path d="M27 20h12M33 14v12" stroke="#eaf7ec" stroke-width="3"/>',
  cacto: '<path d="M24 42V16a8 8 0 0 1 16 0v26z" fill="#4fae5b"/><path d="M24 32h-6q-6 0-6-6v-4M40 28h6q6 0 6-6v-4" fill="none" stroke="#3b2a3a" stroke-width="10"/><path d="M25 32h-7q-6 0-6-6v-4M39 28h7q6 0 6-6v-4" fill="none" stroke="#4fae5b" stroke-width="5.500"/><circle cx="32" cy="8" r="4" fill="#ff7eb0"/><path d="M15 41h34l-5 18H20z" fill="#d9703e"/>',
  girassol: '<path d="M32 34v26" stroke="#3f8f46" stroke-width="5"/><path d="M32 52q12-10 18 0-9 7-18 0z" fill="#62b545"/><g fill="#ffc62e"><circle cx="32" cy="9" r="7"/><circle cx="45" cy="15" r="7"/><circle cx="48" cy="28" r="7"/><circle cx="39" cy="39" r="7"/><circle cx="25" cy="39" r="7"/><circle cx="16" cy="28" r="7"/><circle cx="19" cy="15" r="7"/></g><circle cx="32" cy="24" r="11" fill="#7a4a28"/>',
  broto: '<path d="M32 40V22" stroke-width="4"/><path d="M32 26Q12 28 10 10q20-2 22 16z" fill="#7ccf5f"/><path d="M32 24q2-18 22-14-2 18-22 14z" fill="#55b04a"/><path d="M14 38h36l-3 20H17z" fill="#4aa3b5"/><path d="M12 36h40v8H12z" fill="#7cc7d4"/>'
};
const SIMBOLOS = Object.entries(DESENHOS).map(([k, d]) =>
  `<symbol id="o-${k}" viewBox="0 0 64 64"><g stroke="#3b2a3a" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round">${d}</g></symbol>`).join('');
const objeto = t => `<svg viewBox="0 0 64 64"><use href="#o-${t}"/></svg>`;

// Passageiros montados por combinação: pele, cabelo, roupa e acessório.
function passageiro(n) {
  const pele = ['#f6c9a0', '#8d5a3b', '#e0a372', '#5f3b28', '#ffdcc0'][n % 5];
  const cab = ['#3a2a26', '#c0552b', '#e9b44c', '#7b7f8c', '#5b3a7a', '#1f2a44'][(n * 5 + 1) % 6];
  const roupa = ['#e2586e', '#3f8fd2', '#4fae7b', '#f0a02e', '#8c5bd6', '#2f9c95', '#d96a3a'][(n * 3) % 7];
  const tras = ['', `<path d="M16 34q-4-26 24-26t24 26v24H16z" fill="${cab}"/>`, `<circle cx="40" cy="8" r="9" fill="${cab}"/>`, ''][n % 4];
  const frente = [
    `<path d="M18 32Q18 9 40 9t22 23q-8-10-20-10T18 32z" fill="${cab}"/>`,
    `<path d="M19 31Q20 11 40 11t21 20q-14 0-22-9-6 8-20 9z" fill="${cab}"/>`,
    `<path d="M18 30Q20 11 40 11t22 19q-22-12-44 0z" fill="${cab}"/>`,
    `<path d="M19 25Q22 7 40 7t21 18z" fill="${roupa}"/><path d="M14 24h52v6H14z" fill="#fff3da"/>`
  ][n % 4];
  const extra = [
    '', '<g fill="none"><circle cx="32" cy="36" r="6"/><circle cx="48" cy="36" r="6"/><path d="M38 36h4"/></g>',
    `<path d="M30 45q5-5 10 0 5-5 10 0-4 5-10 2-6 3-10-2z" fill="${cab}"/>`
  ][(n * 7) % 3];
  return `<svg viewBox="0 0 80 84"><g stroke="#3b2a3a" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round">${tras}
    <path d="M10 86q0-24 30-24t30 24z" fill="${roupa}"/><path d="M34 54h12v10q-6 5-12 0z" fill="${pele}"/>
    <ellipse cx="40" cy="36" rx="20" ry="22" fill="${pele}"/><circle cx="32" cy="36" r="1.800" fill="#3b2a3a"/><circle cx="48" cy="36" r="1.800" fill="#3b2a3a"/>
    <path class="boca" d="M34 48q6 5 12 0" fill="none"/>${extra}${frente}</g></svg>`;
}

// Vista da janela da estação, uma por região.
function cenario(c) {
  const v = {
    serra: ['#bfe3ea', '#7fb7a4', '#4f8f7c', '<path d="M0 70 60 22l50 40 60-50 70 55 60-38 100 45v60H0z" fill="#7fb7a4"/><path d="M0 95q100-40 200-8t200-12v50H0z" fill="#4f8f7c"/>'],
    praia: ['#ffe2b0', '#5cc3cf', '#f5cf8a', '<circle cx="310" cy="40" r="22" fill="#ff9d5c"/><path d="M0 64h400v60H0z" fill="#5cc3cf"/><path d="M0 98q120-22 230-4t170-8v40H0z" fill="#f5cf8a"/>'],
    cidade: ['#4b4a86', '#2f2f63', '#ffd45c', '<path d="M0 60h40V30h45v40h30V14h50v50h35V40h50v24h30V20h45v45h35V36h40v90H0z" fill="#2f2f63"/><path d="M52 42h8M66 54h8M126 26h8M144 42h8M212 52h8M292 34h8M308 50h8M372 50h8" stroke="#ffd45c" stroke-width="7"/><circle cx="245" cy="18" r="10" fill="#fff3da"/>']
  }[c];
  return `<svg viewBox="0 0 400 120" preserveAspectRatio="xMidYMid slice"><path d="M0 0h400v120H0z" fill="${v[0]}"/>${v[3]}</svg>`;
}
