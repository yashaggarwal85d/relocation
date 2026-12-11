// Keyboard, mouse and gamepad, read once a frame into one plain state.
//   move: {x, y} (x right, y forward, length 0..1), walk, sprint, strafe (held),
//   jump (pressed this frame), look: {x, y} (radians this frame), zoom (wheel steps this frame)
export class Input {
  constructor(el, { pads = true } = {}) {
    this.el = el;
    this.pads = pads; // off in headless checks: this PC's real gamepad shows up in headless browsers too
    this.keys = new Set();
    this.pressed = new Set();
    this.mouse = { x: 0, y: 0, wheel: 0, right: false, drag: false };
    this.walkToggle = false;
    this.pad = { a: false, l3: false, sprint: false };
    this.sensitivity = 0.0022;
    this.override = null; // scripted input for captures
    this.lockable = true;
    const typing = () => document.activeElement?.tagName === 'INPUT';
    const down = (e) => {
      if (typing()) return;
      if (['Space', 'ArrowUp', 'ArrowDown', 'Tab', 'AltLeft', 'AltRight'].includes(e.code)) e.preventDefault();
      if (!this.keys.has(e.code)) this.pressed.add(e.code);
      this.keys.add(e.code);
      if (e.code === 'CapsLock') this.walkToggle = !this.walkToggle;
    };
    const up = (e) => this.keys.delete(e.code);
    addEventListener('keydown', down);
    addEventListener('keyup', up);
    addEventListener('blur', () => this.keys.clear());
    el.addEventListener('mousedown', (e) => {
      if (e.button === 2) this.mouse.right = true;
      if (e.button === 0) this.mouse.drag = true; // where the mouse can't be locked (an embedded page), dragging looks
      // a click locks the mouse for looking, except while a panel or the replay wants the mouse
      if (e.button === 0 && this.lockable && document.pointerLockElement !== el) el.requestPointerLock?.()?.catch?.(() => {});
    });
    addEventListener('mouseup', (e) => { if (e.button === 2) this.mouse.right = false; if (e.button === 0) this.mouse.drag = false; });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    addEventListener('mousemove', (e) => {
      if (document.pointerLockElement === el || this.mouse.right || this.mouse.drag) { this.mouse.x += e.movementX; this.mouse.y += e.movementY; }
    });
    el.addEventListener('wheel', (e) => { this.mouse.wheel += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });
    this.setupTouch();
  }

  // Touch (added for the tracker page): the left part of the screen is a stick that appears where the thumb lands,
  // the rest drags the eye round, the jump button jumps. Pushed past the stick's ring he sprints.
  setupTouch() {
    const el = this.el, R = 56;
    const t = (this.touch = { id: null, ox: 0, oy: 0, x: 0, y: 0, far: false, lookId: null, lx: 0, ly: 0 });
    const stick = document.getElementById('stick'), knob = stick?.firstElementChild;
    const jump = document.getElementById('jump');
    el.style.touchAction = 'none';
    const showStick = (on) => { if (!stick) return; stick.style.opacity = on ? '1' : '0'; stick.style.left = t.ox + 'px'; stick.style.top = t.oy + 'px'; if (knob) knob.style.transform = `translate(${t.x * R}px, ${-t.y * R}px)`; };
    el.addEventListener('touchstart', (e) => {
      e.preventDefault();
      for (const p of e.changedTouches) {
        if (t.id === null && p.clientX < innerWidth * 0.45) { t.id = p.identifier; t.ox = p.clientX; t.oy = p.clientY; t.x = t.y = 0; t.far = false; showStick(true); }
        else if (t.lookId === null) { t.lookId = p.identifier; t.lx = p.clientX; t.ly = p.clientY; }
      }
    }, { passive: false });
    el.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (const p of e.changedTouches) {
        if (p.identifier === t.id) {
          let dx = (p.clientX - t.ox) / R, dy = -(p.clientY - t.oy) / R;
          const len = Math.hypot(dx, dy);
          t.far = len > 1.5;
          if (len > 1) { dx /= len; dy /= len; }
          t.x = dx; t.y = dy; showStick(true);
        } else if (p.identifier === t.lookId) {
          this.mouse.x += (p.clientX - t.lx) * 1.7; this.mouse.y += (p.clientY - t.ly) * 1.2;
          t.lx = p.clientX; t.ly = p.clientY;
        }
      }
    }, { passive: false });
    const end = (e) => {
      for (const p of e.changedTouches) {
        if (p.identifier === t.id) { t.id = null; t.x = t.y = 0; t.far = false; showStick(false); }
        if (p.identifier === t.lookId) t.lookId = null;
      }
    };
    el.addEventListener('touchend', end);
    el.addEventListener('touchcancel', end);
    jump?.addEventListener('touchstart', (e) => { e.preventDefault(); this.pressed.add('Space'); }, { passive: false });
    jump?.addEventListener('click', () => this.pressed.add('Space'));
  }

  read(dt) {
    if (this.override) return this.override(dt);
    const k = this.keys;
    let x = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
    let y = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0);
    let len = Math.hypot(x, y);
    if (len > 1) { x /= len; y /= len; }
    const s = {
      move: { x, y },
      walk: this.walkToggle !== (k.has('AltLeft') || k.has('AltRight')),
      sprint: k.has('ShiftLeft') || k.has('ShiftRight'),
      strafe: (this.mouse.right && document.pointerLockElement === this.el) || k.has('KeyF'),
      jump: this.pressed.has('Space'),
      look: { x: this.mouse.x * this.sensitivity, y: this.mouse.y * this.sensitivity },
      zoom: this.mouse.wheel,
      device: 'keyboard',
    };
    if (this.touch && (this.touch.x || this.touch.y)) { s.move = { x: this.touch.x, y: this.touch.y }; s.sprint = this.touch.far; s.walk = Math.hypot(this.touch.x, this.touch.y) < 0.45; s.device = 'pad'; }
    this.mouse.x = this.mouse.y = this.mouse.wheel = 0;
    this.pressed.clear();

    // gamepad: left stick moves (its tilt sets the speed), right stick looks, L3 sprints,
    // A jumps, LT strafes, d-pad up/down zooms
    const pad = this.pads ? [...(navigator.getGamepads?.() ?? [])].find((p) => p && p.connected) : null;
    if (pad) {
      const dz = (v) => (Math.abs(v) < 0.15 ? 0 : Math.sign(v) * (Math.abs(v) - 0.15) / 0.85);
      let px = dz(pad.axes[0] ?? 0), py = -dz(pad.axes[1] ?? 0);
      const pl = Math.hypot(px, py);
      if (pl > 1) { px /= pl; py /= pl; }
      const btn = (i) => !!pad.buttons[i]?.pressed;
      if (pl > 0.01) { s.move = { x: px, y: py }; s.device = 'pad'; s.walk = false; }
      const rx = dz(pad.axes[2] ?? 0), ry = dz(pad.axes[3] ?? 0);
      s.look.x += rx * Math.abs(rx) * 3.2 * dt;
      s.look.y += ry * Math.abs(ry) * 2.2 * dt;
      if (btn(10) && !this.pad.l3) this.pad.sprint = !this.pad.sprint;
      if (pl < 0.2) this.pad.sprint = false;
      if (this.pad.sprint || btn(5)) s.sprint = true;
      if (btn(0) && !this.pad.a) s.jump = true;
      if ((pad.buttons[6]?.value ?? 0) > 0.4) s.strafe = true;
      if (btn(12)) s.zoom -= 4 * dt;
      if (btn(13)) s.zoom += 4 * dt;
      this.pad.a = btn(0); this.pad.l3 = btn(10);
      if (rx || ry || pl > 0.01 || btn(0)) s.device = 'pad';
    }
    return s;
  }
}
