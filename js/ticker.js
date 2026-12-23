// Kreslení v čase. Mezi snímky stránka opravdu spí: kdyby se jen přeskakovaly, budil by se iPad
// 60krát za vteřinu i tehdy, když stačí 8 snímků, a to stojí baterii.

// draw(t) nakreslí snímek a vrátí, za kolik milisekund má být další (0 = hned), nebo null, když je konec.
// Vrátí { now, stop }: now() nakreslí snímek hned (i po zastavení), stop() kreslení zastaví.
export function ticker(draw) {
  let timer = 0, raf = 0;
  const stop = () => { clearTimeout(timer); cancelAnimationFrame(raf); };
  const now = () => { stop(); raf = requestAnimationFrame(frame); };
  function frame(t) {
    const wait = draw(t);
    if (wait === null) return;
    if (wait > 20) timer = setTimeout(now, wait - 10); // na snímek displeje se pak ještě chvilku čeká
    else now();
  }
  now();
  return { now, stop };
}
