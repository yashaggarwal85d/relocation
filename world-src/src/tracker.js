// Embedding for the PR tracker page (added for personal use, MIT like the rest).
//   ?bg   the world is a moving painted background: no wanderer, no input, the eye slowly turns round the start.
// The page sends {tracker:'play'} to let him spawn and free-roam, {tracker:'bg'} to go back, {tracker:'scroll', v}.
const q = new URLSearchParams(location.search);
const IDLE = { move: { x: 0, y: 0 }, walk: false, sprint: false, strafe: false, jump: false, look: { x: 0, y: 0 }, zoom: 0, device: 'keyboard' };

export function tracker({ input, follow, respawn }) {
  const tk = { bg: q.has('bg'), embedded: window.parent !== window, scroll: 0, t: 0 };
  const basePitch = follow.pitch;
  const idle = (dt) => { tk.t += dt; return { ...IDLE, move: { x: 0, y: 0 }, look: { x: dt * 0.045, y: 0 } }; };
  const setBg = (on) => {
    tk.bg = on;
    input.override = on ? idle : null;
    document.documentElement.classList.toggle('bg', on);
    if (!on) { respawn(); follow.pitch = basePitch; }
  };
  setBg(tk.bg);
  addEventListener('message', (e) => {
    const m = e.data;
    if (!m || typeof m !== 'object' || !m.tracker) return;
    if (m.tracker === 'play') { setBg(false); focus(); }
    else if (m.tracker === 'bg') { document.exitPointerLock?.(); setBg(true); }
    else if (m.tracker === 'scroll') tk.scroll = Math.max(0, Math.min(1, +m.v || 0));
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
  /** The background draws at about 30 frames a second, to spare the phone. */
  tk.skip = (ms) => tk.bg && ms < 30;
  tk.ready = () => { if (tk.embedded) parent.postMessage({ tracker: 'ready' }, '*'); };
  return tk;
}
