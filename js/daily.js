// Dnešní úkoly: každý den tři jiné (péče, počítání, čeština nebo prvouka). Bez stránky.

const POOL = [
  [ // péče
    { id: 'd-fed', icon: 'fish', event: 'fed', text: (p) => `Nakrm ${p.acc}.` },
    { id: 'd-wash', icon: 'sponge', event: 'washed', text: (p) => `Vykoupej ${p.acc}.` },
    { id: 'd-sleep', icon: 'moon', event: 'slept', text: (p) => `Ulož ${p.acc} ke spánku.` },
    { id: 'd-pet', icon: 'heart', event: 'petted', text: (p) => `Pomazli se. ${p.name} na to čeká.` },
    { id: 'd-care', icon: 'sun', parts: ['fed', 'washed', 'played'], text: () => 'Velká péče: jídlo, koupel a hraní.' },
  ],
  [ // počítání
    { id: 'd-solve4', icon: 'coin', event: 'solved', times: 4, text: () => 'Vyřeš 4 příklady na první pokus.' },
    { id: 'd-solve7', icon: 'coin', event: 'solved', times: 7, text: () => 'Vyřeš 7 příkladů na první pokus.' },
    { id: 'd-row', icon: 'coin', event: 'solved', times: 4, resetOn: 'miss', text: () => 'Vyřeš 4 příklady v řadě bez chyby.' },
    { id: 'd-job', icon: 'icecream', event: 'job', text: () => 'Dokonči jednu brigádu. Najdeš ji v obchodě.' },
    { id: 'd-job2', icon: 'icecream', event: 'job', times: 2, text: () => 'Dokonči dvě brigády.' },
  ],
  [ // čeština a prvouka
    { id: 'd-maze', icon: 'letter', event: 'cz', times: 3, text: () => 'Otevři v bludišti 3 dveře na první pokus.' },
    { id: 'd-catch', icon: 'letter', event: 'catch', text: () => 'Dohraj chytání písmen.' },
    { id: 'd-pairs', icon: 'letter', event: 'pairs', text: () => 'Najdi v pexesu všechny dvojice slov.' },
    { id: 'd-trip', icon: 'boot', event: 'trip', text: (p) => `Vezmi ${p.acc} na výlet.` },
    { id: 'd-world', icon: 'boot', event: 'pr', times: 3, text: () => 'Odpověz na výletě na 3 otázky na první pokus.' },
  ],
];

export const dayKey = (now = new Date()) => `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;

// Stejný den dá vždycky stejné tři úkoly, další den jsou všechny jiné.
export function dailyTasks(now = new Date()) {
  const n = Math.round(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
  return POOL.map((list, k) => list[(n * (k + 1) + Math.floor(n / list.length) * (k === 0 ? 0 : 1) + k) % list.length]);
}
