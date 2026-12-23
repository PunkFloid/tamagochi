// Spouští ho aplikace v iPadu uvnitř stránky Emčina dne. Vrátí text (JSON), co je na nástěnce splněné.
// Čte přímo hotovou nástěnku, takže platí stejná pravidla (škola, prázdniny, nemoc), jaká vidí Emča.
// Názvy dailyView, schoolState, tasksState, choresState, sick, sickBusy a rendered jsou z dashboard.js v emca-app.
(() => {
  const answer = (x) => JSON.stringify(x);
  if (location.pathname === '/vstup') return answer({ state: 'login' });
  if (location.pathname === '/ucet') return answer({ state: 'parent' });
  try {
    if (dailyView?.status === 'denied') return answer({ state: 'login' });
    if (dailyView?.snapshot && dailyView.snapshot.role !== 'child') return answer({ state: 'parent' });
    if (dailyView?.status !== 'ready' || schoolState !== 'ready' || tasksState !== 'ready' || choresState !== 'ready' || sickBusy) return answer({ state: 'wait' });
    const undone = (box, attr, label) => [...document.querySelectorAll(`${box} button`)]
      .filter((b) => b.getAttribute(attr) !== 'true').map((b) => b.querySelector(label).textContent.trim());
    return answer({
      state: 'ok', day: rendered, sick: !!sick,
      missing: [...undone('#must', 'aria-pressed', 'span'), ...undone('#extra', 'aria-checked', '.chore-label')],
    });
  } catch (e) {
    return answer({ state: 'wait' });
  }
})();
