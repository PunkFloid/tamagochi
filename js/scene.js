// Kreslení domečku a kočičky (SVG = obrázek z tvarů, ostrý na každém displeji).
// Souřadnice scény: šířka 1000, výška 750. Podle tvaru obrazovky se přidá kus zdi nebo pokoje (viz fit).

export const FUR_COLORS = {
  orange: { fur: '#f6b26b', light: '#fde3c4', stripe: '#e7924a', name: 'zrzavá' },
  grey:   { fur: '#b9b6c9', light: '#eceaf3', stripe: '#9792ab', name: 'šedá' },
  cream:  { fur: '#fff1dc', light: '#ffffff', stripe: '#efd3a8', name: 'bílá' },
  black:  { fur: '#5e5668', light: '#8d859a', stripe: '#4a4354', name: 'černá' },
};

const SPOTS = {
  center: 'translate(500px, 705px) scale(1.25)',
  bed: 'translate(245px, 650px) scale(0.92)',
};

// Ozdoby, které dítě získá za splněné úkoly (pořadí = pořadí hvězdiček).
export const DECORATIONS = [
  'Na zeď přibyl obrázek rybičky.',
  'Do domečku přibyla kytička.',
  'Na krk přibyla mašlička.',
  'Na zem přibyl kobereček.',
  'Rozsvítila se světýlka.',
  'Do pelíšku přibyl polštářek.',
  'Přibyla myška na hraní.',
  'Na zeď přibyly hvězdičky.',
  'Přibylo škrabadlo.',
];

const ROOM = `
<defs>
  <pattern id="wallDots" width="60" height="60" patternUnits="userSpaceOnUse">
    <circle cx="15" cy="15" r="4" fill="#f9d3c7"/>
    <circle cx="45" cy="45" r="4" fill="#fbdcd0"/>
  </pattern>
</defs>

<!-- zeď a podlaha -->
<rect x="-1500" y="-1500" width="4000" height="1990" fill="#fde7dc"/>
<rect x="-1500" y="-1500" width="4000" height="1990" fill="url(#wallDots)"/>
<rect x="-1500" y="490" width="4000" height="1000" fill="#f2d7bf"/>
<g stroke="#e6c6a8" stroke-width="3">
  <line x1="-1500" y1="560" x2="2500" y2="560"/>
  <line x1="-1500" y1="640" x2="2500" y2="640"/>
  <line x1="-1500" y1="720" x2="2500" y2="720"/>
  <line x1="300" y1="490" x2="300" y2="560"/>
  <line x1="700" y1="490" x2="700" y2="560"/>
  <line x1="150" y1="560" x2="150" y2="640"/>
  <line x1="560" y1="560" x2="560" y2="640"/>
  <line x1="850" y1="560" x2="850" y2="640"/>
  <line x1="380" y1="640" x2="380" y2="720"/>
  <line x1="760" y1="640" x2="760" y2="720"/>
</g>
<rect x="-1500" y="476" width="4000" height="18" fill="#fff8f2"/>

<!-- okno -->
<g id="window">
  <rect x="405" y="60" width="190" height="190" rx="18" fill="#fff"/>
  <rect x="420" y="75" width="160" height="160" rx="10" fill="#cfe7ff"/>
  <g id="sun"><circle cx="545" cy="115" r="22" fill="#ffe08a"/><ellipse cx="470" cy="190" rx="34" ry="14" fill="#fff"/><ellipse cx="495" cy="182" rx="22" ry="12" fill="#fff"/></g>
  <g id="moon"><rect x="420" y="75" width="160" height="160" rx="10" fill="#5b6a9a"/><circle cx="540" cy="115" r="22" fill="#fff6c9"/><circle cx="551" cy="107" r="20" fill="#5b6a9a"/><circle cx="455" cy="110" r="3" fill="#fff"/><circle cx="480" cy="160" r="2.5" fill="#fff"/><circle cx="560" cy="190" r="3" fill="#fff"/></g>
  <rect x="496" y="75" width="8" height="160" fill="#fff"/>
  <rect x="420" y="151" width="160" height="8" fill="#fff"/>
  <path d="M395,50 Q420,150 395,265 L430,265 Q450,150 430,50 Z" fill="#f7b7c9"/>
  <path d="M605,50 Q580,150 605,265 L570,265 Q550,150 570,50 Z" fill="#f7b7c9"/>
  <rect x="385" y="42" width="230" height="12" rx="6" fill="#e59ab0"/>
</g>

<!-- ozdoby na zdi -->
<g class="deco" data-deco="1">
  <rect x="170" y="130" width="130" height="100" rx="10" fill="#fff" stroke="#c9b6ff" stroke-width="8"/>
  <ellipse cx="228" cy="180" rx="34" ry="20" fill="#8ccfe9"/>
  <path d="M260,180 L285,162 L285,198 Z" fill="#8ccfe9"/>
  <circle cx="212" cy="175" r="4" fill="#4a3f55"/>
</g>
<g class="deco" data-deco="5">
  <path d="M120,30 Q300,95 500,30 Q700,95 880,30" fill="none" stroke="#8fd6b4" stroke-width="4"/>
  <circle cx="170" cy="50" r="10" fill="#ffd27a"/><circle cx="240" cy="64" r="10" fill="#f7b7c9"/>
  <circle cx="310" cy="66" r="10" fill="#a9d4ff"/><circle cx="380" cy="56" r="10" fill="#c9b6ff"/>
  <circle cx="620" cy="56" r="10" fill="#ffd27a"/><circle cx="690" cy="66" r="10" fill="#f7b7c9"/>
  <circle cx="760" cy="64" r="10" fill="#a9d4ff"/><circle cx="830" cy="50" r="10" fill="#c9b6ff"/>
</g>
<g class="deco" data-deco="8" fill="#ffd27a">
  <path d="M740,140 l9,18 20,3 -14,14 3,20 -18,-9 -18,9 3,-20 -14,-14 20,-3 z"/>
  <path d="M800,220 l6,12 13,2 -9,9 2,13 -12,-6 -12,6 2,-13 -9,-9 13,-2 z" fill="#f7b7c9"/>
  <path d="M700,250 l6,12 13,2 -9,9 2,13 -12,-6 -12,6 2,-13 -9,-9 13,-2 z" fill="#c9b6ff"/>
</g>

<!-- kytička -->
<g class="deco" data-deco="2">
  <path d="M370,420 Q360,360 335,340 M370,420 Q375,350 400,325 M370,420 Q390,380 420,370" stroke="#79c49a" stroke-width="7" fill="none" stroke-linecap="round"/>
  <ellipse cx="335" cy="338" rx="16" ry="10" fill="#8fd6b4"/>
  <ellipse cx="420" cy="368" rx="16" ry="10" fill="#8fd6b4"/>
  <circle cx="400" cy="322" r="14" fill="#f7b7c9"/><circle cx="400" cy="322" r="6" fill="#ffd27a"/>
  <path d="M340,420 L400,420 L390,490 L350,490 Z" fill="#f4a988"/>
</g>

<!-- škrabadlo -->
<g class="deco" data-deco="9">
  <rect x="810" y="300" width="36" height="300" rx="8" fill="#e9cfa6"/>
  <g stroke="#d4b183" stroke-width="4"><line x1="810" y1="330" x2="846" y2="345"/><line x1="810" y1="370" x2="846" y2="385"/><line x1="810" y1="410" x2="846" y2="425"/><line x1="810" y1="450" x2="846" y2="465"/><line x1="810" y1="490" x2="846" y2="505"/><line x1="810" y1="530" x2="846" y2="545"/></g>
  <rect x="780" y="285" width="96" height="22" rx="10" fill="#c9b6ff"/>
  <rect x="770" y="595" width="116" height="24" rx="10" fill="#c9b6ff"/>
</g>

<!-- kobereček -->
<g class="deco" data-deco="4">
  <ellipse cx="500" cy="680" rx="200" ry="50" fill="#dff5ec"/>
  <ellipse cx="500" cy="680" rx="160" ry="38" fill="none" stroke="#b6e6cf" stroke-width="8"/>
  <ellipse cx="500" cy="680" rx="110" ry="24" fill="none" stroke="#f7c9d6" stroke-width="8"/>
</g>

<!-- pelíšek (zadní část) -->
<g id="bedBack">
  <ellipse cx="245" cy="610" rx="125" ry="52" fill="#b9a4f5"/>
  <ellipse cx="245" cy="622" rx="100" ry="32" fill="#ece6ff"/>
  <g class="deco" data-deco="6">
    <path d="M300,600 c0,-14 18,-20 26,-6 c8,-14 26,-8 26,6 c0,16 -26,28 -26,28 s-26,-12 -26,-28z" fill="#f7a8bf"/>
  </g>
</g>

<!-- miska -->
<g id="bowl">
  <ellipse cx="760" cy="650" rx="70" ry="18" fill="#c48a5a"/>
  <path d="M690,650 Q700,700 760,702 Q820,700 830,650 Z" fill="#a9d4ff"/>
  <ellipse cx="760" cy="650" rx="70" ry="14" fill="none" stroke="#86bff2" stroke-width="5"/>
  <text x="760" y="690" text-anchor="middle" font-size="24" font-weight="700" fill="#fff">MŇAM</text>
</g>

<!-- klubíčko (hračka) -->
<g id="yarnStatic">
  <circle cx="860" cy="690" r="28" fill="#f7b7c9"/>
  <path d="M838,675 Q860,700 882,678 M836,692 Q860,712 884,694 M850,664 Q840,690 856,716" stroke="#e591ab" stroke-width="4" fill="none"/>
  <path d="M888,692 Q910,700 900,730" stroke="#e591ab" stroke-width="4" fill="none"/>
</g>

<!-- myška -->
<g class="deco" data-deco="7">
  <ellipse cx="640" cy="725" rx="26" ry="16" fill="#c9c4d6"/>
  <circle cx="618" cy="712" r="9" fill="#c9c4d6"/><circle cx="618" cy="712" r="5" fill="#f7b7c9"/>
  <circle cx="622" cy="722" r="3" fill="#4a3f55"/>
  <path d="M666,728 Q690,735 685,712" stroke="#c9c4d6" stroke-width="4" fill="none"/>
</g>

<rect id="nightShade" x="-1500" y="-1500" width="4000" height="3000" fill="#2b2f5c"/>
`;

function catSVG() {
  return `
<g id="catPos">
 <g id="catAnim">
  <g id="cat" data-face="ok">
    <!-- ocásek -->
    <g id="catTail" style="transform-origin: 55px -30px">
      <path d="M55,-30 C130,-25 140,-95 110,-150" fill="none" style="stroke:var(--fur)" stroke-width="26" stroke-linecap="round"/>
    </g>
    <g id="catBody">
      <!-- tělíčko -->
      <ellipse cx="0" cy="-72" rx="78" ry="72" style="fill:var(--fur)"/>
      <ellipse cx="0" cy="-62" rx="46" ry="52" style="fill:var(--light)"/>
      <!-- tlapky -->
      <ellipse cx="-38" cy="-8" rx="24" ry="13" style="fill:var(--fur)"/>
      <ellipse cx="38" cy="-8" rx="24" ry="13" style="fill:var(--fur)"/>
      <!-- mašlička (ozdoba) -->
      <g class="deco" data-deco="3">
        <path d="M0,-128 L-30,-144 L-30,-110 Z M0,-128 L30,-144 L30,-110 Z" fill="#f78fb0"/>
        <circle cx="0" cy="-128" r="9" fill="#e86f98"/>
      </g>
      <!-- hlavička -->
      <g id="catHead">
        <path d="M-70,-190 L-58,-268 L-12,-232 Z" style="fill:var(--fur)"/>
        <path d="M70,-190 L58,-268 L12,-232 Z" style="fill:var(--fur)"/>
        <path d="M-58,-200 L-52,-250 L-26,-228 Z" fill="#f9c3d1"/>
        <path d="M58,-200 L52,-250 L26,-228 Z" fill="#f9c3d1"/>
        <ellipse cx="0" cy="-175" rx="80" ry="68" style="fill:var(--fur)"/>
        <path d="M-12,-238 L-8,-215 M0,-241 L0,-216 M12,-238 L8,-215" style="stroke:var(--stripe)" stroke-width="6" stroke-linecap="round"/>
        <ellipse cx="0" cy="-148" rx="34" ry="24" style="fill:var(--light)"/>

        <!-- očička -->
        <g id="eyesOpen" class="face f-ok f-sad f-meow">
          <ellipse cx="-30" cy="-180" rx="15" ry="17" fill="#fff"/>
          <ellipse cx="30" cy="-180" rx="15" ry="17" fill="#fff"/>
          <ellipse cx="-28" cy="-178" rx="10" ry="13" fill="#3b3044"/>
          <ellipse cx="28" cy="-178" rx="10" ry="13" fill="#3b3044"/>
          <circle cx="-24" cy="-183" r="4" fill="#fff"/>
          <circle cx="32" cy="-183" r="4" fill="#fff"/>
        </g>
        <g class="face f-happy f-eat" stroke="#3b3044" stroke-width="6" fill="none" stroke-linecap="round">
          <path d="M-44,-176 Q-30,-196 -16,-176"/>
          <path d="M16,-176 Q30,-196 44,-176"/>
        </g>
        <g class="face f-sleep" stroke="#3b3044" stroke-width="6" fill="none" stroke-linecap="round">
          <path d="M-44,-180 Q-30,-168 -16,-180"/>
          <path d="M16,-180 Q30,-168 44,-180"/>
        </g>
        <g class="face f-sad" stroke="#3b3044" stroke-width="5" stroke-linecap="round">
          <line x1="-44" y1="-204" x2="-20" y2="-212"/>
          <line x1="44" y1="-204" x2="20" y2="-212"/>
        </g>
        <path class="face f-sad" d="M-36,-160 q-7,12 0,16 q7,-4 0,-16z" fill="#9fd3ff"/>

        <!-- tvářičky -->
        <g class="face f-happy f-eat f-sleep" fill="#f9a8bf" opacity=".6">
          <ellipse cx="-52" cy="-150" rx="13" ry="8"/>
          <ellipse cx="52" cy="-150" rx="13" ry="8"/>
        </g>

        <!-- čumáček a pusinka -->
        <path d="M-8,-160 L8,-160 L0,-151 Z" fill="#f48aa7"/>
        <path class="face f-happy" d="M-16,-146 Q-8,-134 0,-148 Q8,-134 16,-146" stroke="#3b3044" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path class="face f-ok f-sleep" d="M-10,-145 Q-5,-140 0,-148 Q5,-140 10,-145" stroke="#3b3044" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path class="face f-sad" d="M-13,-136 Q0,-148 13,-136" stroke="#3b3044" stroke-width="4" fill="none" stroke-linecap="round"/>
        <ellipse class="face f-eat f-meow" cx="0" cy="-140" rx="11" ry="10" fill="#c2577a"/>

        <!-- vousky -->
        <g stroke="#b7a9b9" stroke-width="3" stroke-linecap="round">
          <line x1="-40" y1="-150" x2="-92" y2="-160"/>
          <line x1="-40" y1="-143" x2="-92" y2="-138"/>
          <line x1="40" y1="-150" x2="92" y2="-160"/>
          <line x1="40" y1="-143" x2="92" y2="-138"/>
        </g>
      </g>

      <!-- špína (když je dlouho neumytá) -->
      <g id="dirt" fill="#b58b6a" opacity="0">
        <circle cx="-40" cy="-80" r="10"/><circle cx="35" cy="-50" r="8"/>
        <circle cx="50" cy="-200" r="7"/><circle cx="-20" cy="-28" r="9"/>
        <circle cx="-55" cy="-190" r="6"/><circle cx="20" cy="-100" r="6"/>
      </g>
    </g>

    <!-- Zzz při spaní -->
    <text class="zzz" x="60" y="-240" font-size="36" font-weight="800" fill="#8b7fd1">Z</text>
    <text class="zzz" x="85" y="-275" font-size="44" font-weight="800" fill="#8b7fd1">Z</text>
    <text class="zzz" x="115" y="-315" font-size="52" font-weight="800" fill="#8b7fd1">Z</text>

    <!-- místo pusinky, kam se nosí jídlo -->
    <circle id="mouthTarget" cx="0" cy="-145" r="24" fill="transparent"/>
    <!-- neviditelná plocha pro dotyk -->
    <ellipse id="catHit" cx="0" cy="-130" rx="105" ry="140" fill="transparent"/>
  </g>
 </g>

 <!-- bublinka s přáním -->
 <g id="bubble" class="hidden" pointer-events="none">
  <g id="bubbleInner">
    <circle cx="82" cy="-240" r="8" fill="#fff"/>
    <circle cx="100" cy="-262" r="13" fill="#fff"/>
    <ellipse cx="160" cy="-310" rx="62" ry="50" fill="#fff"/>
    <text id="bubbleText" x="160" y="-292" font-size="54" text-anchor="middle">🐟</text>
  </g>
 </g>
</g>`;
}

const BED_FRONT = `
<path d="M120,612 Q125,680 245,682 Q365,680 370,612 Q340,650 245,652 Q150,650 120,612 Z" fill="#a58ded"/>
`;

export function createScene(holder) {
  holder.innerHTML = `
<svg id="scene" viewBox="0 0 1000 750" preserveAspectRatio="xMidYMax meet" xmlns="http://www.w3.org/2000/svg">
  ${ROOM}
  ${catSVG()}
  ${BED_FRONT}
</svg>`;

  const svg = holder.querySelector('svg');
  const $ = (sel) => svg.querySelector(sel);
  const catPos = $('#catPos');
  const catAnim = $('#catAnim');
  const cat = $('#cat');
  let spot = 'center';

  function animate(cls) {
    catAnim.classList.remove('jump', 'shake', 'happyHop');
    // vynutí znovuspuštění animace
    void catAnim.getBoundingClientRect();
    catAnim.classList.add(cls);
  }
  catAnim.addEventListener('animationend', () => catAnim.classList.remove('jump', 'shake', 'happyHop'));

  function center(el) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  const api = {
    svg,
    catHit: $('#catHit'),

    setColor(key) {
      const c = FUR_COLORS[key] || FUR_COLORS.orange;
      svg.style.setProperty('--fur', c.fur);
      svg.style.setProperty('--light', c.light);
      svg.style.setProperty('--stripe', c.stripe);
    },

    setFace(face) { cat.dataset.face = face; },
    getFace() { return cat.dataset.face; },

    setFlags({ sad = false, sleeping = false, night = false }) {
      cat.classList.toggle('sad', sad);
      cat.classList.toggle('sleeping', sleeping);
      svg.classList.toggle('night', night);
    },

    setBubble(emoji) {
      const b = $('#bubble');
      if (emoji) {
        $('#bubbleText').textContent = emoji;
        b.classList.remove('hidden');
      } else {
        b.classList.add('hidden');
      }
    },

    setDirt(level) { $('#dirt').setAttribute('opacity', String(Math.max(0, Math.min(1, level)))); },

    moveCat(where) {
      spot = where;
      catPos.style.transform = SPOTS[where];
    },
    get spot() { return spot; },

    jump() { animate('jump'); },
    shake() { animate('shake'); },
    hop() { animate('happyHop'); },

    showDecorations(count, highlightIndex = -1) {
      svg.querySelectorAll('.deco').forEach((el) => {
        const n = Number(el.dataset.deco);
        el.classList.toggle('on', n <= count);
        el.classList.toggle('new', n === highlightIndex);
      });
    },

    showStaticYarn(on) { $('#yarnStatic').style.display = on ? '' : 'none'; },

    // Poloha věcí na obrazovce (v pixelech), aby k nim šlo přetahovat.
    mouthPoint() { return center($('#mouthTarget')); },
    catCenter() { return center($('#catHit')); },
    catRect() { return $('#catHit').getBoundingClientRect(); },
    bowlPoint() { return center($('#bowl')); },
    yarnPoint() { return center($('#yarnStatic')); },
    headPoint() { return center($('#catHead')); },
  };

  // Přizpůsobí výřez scény tvaru obrazovky: nic se neořízne,
  // na výšku přibude zeď nahoře, na šířku kus pokoje po stranách.
  function fit() {
    const r = holder.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const aspect = r.width / r.height;
    const W = 1000, H = 750;
    if (aspect < W / H) {
      // na výšku se boky lehce oříznou (max. o 90), ať je kočička větší
      const w = Math.max(820, Math.min(W, H * aspect));
      const h = w / aspect;
      svg.setAttribute('viewBox', `${(W - w) / 2} ${H - h} ${w} ${h}`);
    } else {
      const w = H * aspect;
      svg.setAttribute('viewBox', `${(W - w) / 2} 0 ${w} ${H}`);
    }
  }
  if (window.ResizeObserver) new ResizeObserver(fit).observe(holder);
  window.addEventListener('resize', fit);
  fit();

  api.moveCat('center');
  return api;
}
