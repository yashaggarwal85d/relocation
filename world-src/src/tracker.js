// Embedding for the PR tracker page (added for personal use, MIT like the rest).
//   ?bg   the world is a moving painted background: no wanderer, no input, the eye sways gently over the view.
// The page sends {tracker:'play'} to let him spawn and free-roam, {tracker:'bg'} to go back,
// {tracker:'scroll', v, deep} as the page scrolls, and {tracker:'pause', on} while it wants the world still.
const q = new URLSearchParams(location.search);
const IDLE = { walk: false, sprint: false, strafe: false, jump: false, zoom: 0, device: 'keyboard' };
const low = q.get('quality') === 'low';

export function tracker({ input, follow, respawn, ratio }) {
  const tk = { bg: q.has('bg'), embedded: window.parent !== window, scroll: 0, deep: false, paused: false, t: 0 };
  const basePitch = follow.pitch;
  // the eye swings slowly left and right of the way ahead and back, never round into the trees behind
  let swayWas = 0;
  const idle = (dt) => {
    tk.t += dt;
    const sway = 0.32 * Math.sin(tk.t * 0.07);
    const d = sway - swayWas; swayWas = sway;
    return { ...IDLE, move: { x: 0, y: 0 }, look: { x: -d, y: 0 } };
  };
  // the background is drawn with fewer pixels (it sits behind panels); playing gets the full picture back
  const bgRatio = () => Math.min(devicePixelRatio, 1, Math.max(0.6, 1500 / innerWidth));
  const playRatio = () => Math.min(devicePixelRatio, low ? 1 : 1.5);
  const setBg = (on) => {
    tk.bg = on;
    input.override = on ? idle : null;
    document.documentElement.classList.toggle('bg', on);
    if (on) { swayWas = 0; tk.t = 0; }
    respawn();
    follow.pitch = basePitch;
    ratio?.(on ? bgRatio() : playRatio());
  };
  setBg(tk.bg);
  addEventListener('resize', () => ratio?.(tk.bg ? bgRatio() : playRatio()));
  addEventListener('message', (e) => {
    const m = e.data;
    if (!m || typeof m !== 'object' || !m.tracker) return;
    if (m.tracker === 'play') { tk.paused = false; setBg(false); focus(); }
    else if (m.tracker === 'bg') { document.exitPointerLock?.(); setBg(true); }
    else if (m.tracker === 'scroll') { tk.scroll = Math.max(0, Math.min(1, +m.v || 0)); tk.deep = !!m.deep; }
    else if (m.tracker === 'pause') tk.paused = !!m.on;
  });
  addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && !document.pointerLockElement && !tk.bg && tk.embedded) parent.postMessage({ tracker: 'exit' }, '*');
  });
  /** Each frame, before the eye moves: in the background, scrolling the page tips the eye down over the land. */
  tk.frame = (dt) => {
    if (!tk.bg) return;
    const want = basePitch + tk.scroll * 0.32;
    follow.pitch += (want - follow.pitch) * (1 - Math.exp(-2 * dt));
  };
  /** In the background: about 30 frames a second at the top, 20 once the page is scrolled into its panels, none while paused. */
  tk.skip = (ms) => tk.bg && (tk.paused || ms < (tk.deep ? 48 : 31));
  tk.reratio = () => ratio?.(tk.bg ? bgRatio() : playRatio());
  tk.ready = () => { if (tk.embedded) parent.postMessage({ tracker: 'ready' }, '*'); };
  return tk;
}
