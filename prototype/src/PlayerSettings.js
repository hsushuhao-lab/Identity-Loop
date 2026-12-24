import { soundManager } from './audio/SoundManager.js';
import { comfort } from './player/ComfortSettings.js';
import { installComfortHud } from './player/ComfortHud.js';

export function bindPlayerSettings(controller) {
  const readStorage = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const writeStorage = (key, val) => { try { localStorage.setItem(key, val); } catch {} };
  const audioVolEl = document.getElementById('audio-volume');
  const audioVolValEl = document.getElementById('audio-volume-value');
  const audioMuteEl = document.getElementById('audio-mute');
  const lookSensEl = document.getElementById('look-sensitivity');
  const lookSensValEl = document.getElementById('look-sensitivity-value');
  const reduceBobEl = document.getElementById('reduce-headbob');

  if (audioVolEl) {
    const volMax = Number(audioVolEl.max) || 100;
    const volIsPercent = volMax > 1.5;
    const syncAudioUi = () => {
      const vol = Math.max(0, Math.min(1, Number(soundManager.masterVolume ?? 0.85)));
      audioVolEl.value = String(volIsPercent ? Math.round(vol * 100) : vol);
      if (audioVolValEl) audioVolValEl.textContent = `${Math.round(vol * 100)}%`;
      if (audioMuteEl) audioMuteEl.checked = Boolean(soundManager.isMuted);
    };
    syncAudioUi();
    audioVolEl.addEventListener('input', () => {
      const raw = Number(audioVolEl.value);
      const next = volIsPercent ? raw / 100 : raw;
      soundManager.setMasterVolume(next);
      if (audioVolValEl) audioVolValEl.textContent = `${Math.round(Math.max(0, Math.min(1, next)) * 100)}%`;
    });
  }
  if (audioMuteEl) {
    audioMuteEl.checked = Boolean(soundManager.isMuted);
    audioMuteEl.addEventListener('change', () => soundManager.setMuted(audioMuteEl.checked));
  }
  if (lookSensEl) {
    const sensMax = Number(lookSensEl.max) || 100;
    const sensIsPercent = sensMax > 5;
    const rawSaved = Number(readStorage('IdentityLoop_LookSensitivity_v1'));
    const initScale = Number.isFinite(rawSaved) && rawSaved >= 0.4 && rawSaved <= 2.5 ? rawSaved : 1;
    controller.setSensitivityScale(initScale);
    lookSensEl.value = String(sensIsPercent ? Math.round(initScale * 100) : initScale.toFixed(1));
    if (lookSensValEl) lookSensValEl.textContent = `${initScale.toFixed(1)}x`;
    lookSensEl.addEventListener('input', () => {
      const raw = Number(lookSensEl.value);
      const scale = controller.setSensitivityScale(sensIsPercent ? raw / 100 : raw);
      if (lookSensValEl) lookSensValEl.textContent = `${scale.toFixed(1)}x`;
      writeStorage('IdentityLoop_LookSensitivity_v1', String(scale));
    });
  }
  // Field of view, bob, shake, reticle and edge shading. Comfortable values are the default.
  installComfortHud(controller, comfort);
  if (reduceBobEl) {
    const syncBob = () => { reduceBobEl.checked = !comfort.get('headBob'); };
    syncBob();
    comfort.subscribe(syncBob);
    reduceBobEl.addEventListener('change', () => {
      comfort.set('headBob', !reduceBobEl.checked);
      writeStorage('IdentityLoop_ReduceHeadBob_v1', reduceBobEl.checked ? '1' : '0');
    });
  }
}
