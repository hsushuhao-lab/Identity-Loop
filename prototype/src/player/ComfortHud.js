// ComfortHud.js - Applies the comfort settings to the controller and the HUD.
import './comfort.css';
import { comfort as sharedComfort, vignetteLevel } from './ComfortSettings.js';
import { PLAYER_WALK_SPEED } from './FPSController.js';

export function installComfortHud(controller, comfort = sharedComfort) {
  const vignette = document.createElement('div');
  // Not 'comfort-vignette': that id belongs to the settings checkbox for this effect.
  vignette.id = 'comfort-edge-shade';
  vignette.setAttribute('aria-hidden', 'true');
  const hint = document.createElement('div');
  hint.id = 'look-hint';
  hint.setAttribute('role', 'status');
  hint.textContent = '點一下畫面，用滑鼠轉頭　·　或按住左鍵拖曳';
  document.body.append(vignette, hint);

  const apply = () => {
    comfort.applyTo(controller);
    document.body.classList.toggle('comfort-no-crosshair', !comfort.get('crosshair'));
    if (!comfort.get('vignette')) { shade = 0; vignette.style.opacity = '0'; }
  };
  let shade = 0, lastYaw = controller.yaw, last = performance.now(), frame = 0;
  // The shading follows what the player's own input is doing, eased so it never pops.
  const tick = now => {
    frame = requestAnimationFrame(tick);
    const dt = Math.min(0.1, Math.max(0.001, (now - last) / 1000));
    last = now;
    const turn = Math.abs(Math.atan2(Math.sin(controller.yaw - lastYaw), Math.cos(controller.yaw - lastYaw))) / dt;
    lastYaw = controller.yaw;
    if (document.hidden || !comfort.get('vignette')) return;
    const target = controller.enabled ? vignetteLevel(controller.speed, turn, PLAYER_WALK_SPEED) : 0;
    const next = shade + (target - shade) * (1 - Math.exp(-(target > shade ? 5 : 2.5) * dt));
    if (Math.abs(next - shade) < 0.002 && Math.abs(target - next) < 0.002) return;
    shade = next;
    vignette.style.opacity = (shade * 0.6).toFixed(3);
  };
  apply();
  const unsubscribe = comfort.subscribe(apply);
  const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  reduced?.addEventListener?.('change', apply);
  frame = requestAnimationFrame(tick);
  return {
    vignette, hint,
    dispose() {
      cancelAnimationFrame(frame); unsubscribe();
      reduced?.removeEventListener?.('change', apply);
      vignette.remove(); hint.remove();
    }
  };
}
